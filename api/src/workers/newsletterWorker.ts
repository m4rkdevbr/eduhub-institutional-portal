import { Worker } from 'bullmq';
import { getRedisConnection } from '../lib/redis.js';
import { NEWSLETTER_QUEUE_NAME, type NewsletterJobData } from '../lib/newsletterQueue.js';
import { prisma } from '../lib/prisma.js';
import { enviarEmail } from '../lib/email.js';
import { FRONTEND_URL } from '../routes/public.js';

export function iniciarNewsletterWorker() {
  const connection = getRedisConnection();
  if (!connection) {
    console.warn('[Worker] REDIS_URL não configurado — worker de newsletter não iniciado');
    return null;
  }

  const worker = new Worker<NewsletterJobData>(
    NEWSLETTER_QUEUE_NAME,
    async (job) => {
      const { campanhaId, inscritoIds } = job.data;

      const campanha = await prisma.tabelaNewsletterCampanha.findUnique({
        where: { idCampanha: campanhaId },
      });
      if (!campanha) return;

      let enviados = 0;

      for (const inscritoId of inscritoIds) {
        const inscrito = await prisma.tabelaNewsletterInscrito.findUnique({
          where: { idInscrito: inscritoId },
        });
        if (!inscrito?.ativo) continue;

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
          console.error('[NewsletterWorker] Falha envio', inscrito.emailInscrito, e);
        }
      }

      await prisma.tabelaNewsletterCampanha.update({
        where: { idCampanha: campanhaId },
        data: { statusCampanha: 'concluida', totalEnviados: enviados },
      });
    },
    { connection, concurrency: 2 }
  );

  worker.on('failed', (job, err) => {
    console.error('[NewsletterWorker] Falha job', job?.id, err.message);
  });

  console.log('[Worker] Newsletter worker ativo');
  return worker;
}
