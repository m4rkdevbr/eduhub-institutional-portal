import { prisma } from '../lib/prisma.js';
import { enviarEmail } from '../lib/email.js';
import { FRONTEND_URL } from '../routes/public.js';
import { getNewsletterQueue } from '../lib/newsletterQueue.js';
import { redisDisponivel } from '../lib/redis.js';

export async function executarDisparoCampanha(campanhaId: string) {
  const campanha = await prisma.tabelaNewsletterCampanha.findUnique({
    where: { idCampanha: campanhaId },
  });
  if (!campanha) {
    throw new Error('Campanha não encontrada');
  }

  if (['enviando', 'concluida'].includes(campanha.statusCampanha)) {
    throw new Error('Campanha já foi enviada ou está em envio');
  }

  const whereInscritos: { ativo: boolean; perfilSegmento?: string } = { ativo: true };
  if (campanha.segmentoPerfil) {
    whereInscritos.perfilSegmento = campanha.segmentoPerfil;
  }

  const inscritos = await prisma.tabelaNewsletterInscrito.findMany({ where: whereInscritos });
  if (inscritos.length === 0) {
    throw new Error('Nenhum inscrito ativo para o segmento selecionado');
  }

  const queue = getNewsletterQueue();

  if (queue && redisDisponivel()) {
    await prisma.tabelaNewsletterCampanha.update({
      where: { idCampanha: campanha.idCampanha },
      data: { statusCampanha: 'enviando', totalEnviados: 0 },
    });

    await queue.add('enviar-lote', {
      campanhaId: campanha.idCampanha,
      inscritoIds: inscritos.map((i) => i.idInscrito),
    });

    return { enfileirado: true, total: inscritos.length };
  }

  let enviados = 0;

  for (const inscrito of inscritos) {
    try {
      await enviarEmail({
        para: inscrito.emailInscrito,
        assunto: campanha.assuntoEmail,
        html:
          campanha.corpoHtml +
          `<p style="font-size:11px;color:#999"><a href="${FRONTEND_URL}/api/v1/newsletter/descadastrar/${inscrito.tokenDescadastro}">Descadastrar</a></p>`,
      });
      enviados++;
    } catch (e) {
      console.error('Erro envio newsletter', inscrito.emailInscrito, e);
    }
  }

  await prisma.tabelaNewsletterCampanha.update({
    where: { idCampanha: campanha.idCampanha },
    data: { statusCampanha: 'concluida', totalEnviados: enviados },
  });

  return { enfileirado: false, total: enviados };
}

export async function processarCampanhasAgendadas() {
  const agora = new Date();
  const campanhas = await prisma.tabelaNewsletterCampanha.findMany({
    where: {
      statusCampanha: 'agendada',
      dataAgendamento: { lte: agora },
    },
  });

  for (const campanha of campanhas) {
    try {
      await executarDisparoCampanha(campanha.idCampanha);
      console.log('[Scheduler] Campanha disparada:', campanha.tituloInterno);
    } catch (e) {
      console.error('[Scheduler] Falha campanha', campanha.idCampanha, e);
      await prisma.tabelaNewsletterCampanha.update({
        where: { idCampanha: campanha.idCampanha },
        data: { statusCampanha: 'erro' },
      });
    }
  }

  return campanhas.length;
}

function statusInicialCampanha(dataAgendamento?: Date | null): string {
  if (dataAgendamento && dataAgendamento.getTime() > Date.now()) return 'agendada';
  return 'rascunho';
}

export { statusInicialCampanha };
