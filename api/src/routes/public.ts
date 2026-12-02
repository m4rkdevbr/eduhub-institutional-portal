import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { notificarInstitucional } from '../lib/email.js';
import { verificarRecaptcha } from '../lib/recaptcha.js';
import { getPdfQueue } from '../lib/pdfQueue.js';
import { redisDisponivel } from '../lib/redis.js';
import { processarJobPdf } from '../services/pdfJob.js';
import { htmlSeguroParaEmail } from '../lib/sanitizeHtml.js';
import { paginarQuery, responderErroInterno } from '../lib/http.js';
import { frontendBaseUrl, montarUrlAcesso } from '../lib/urlRedirecionamento.js';

export const publicRouter = Router();

const FRONTEND_URL = frontendBaseUrl();

function filtroArtigoPublicado(categoria?: string) {
  const agora = new Date();
  return {
    publicado: true,
    dataPublicacao: { lte: agora },
    ...(categoria && categoria !== 'todos' ? { categoria } : {}),
  };
}

publicRouter.get('/conteudo/artigos', async (req, res) => {
  const categoria = req.query.categoria as string | undefined;
  const { page, perPage, skip } = paginarQuery(req.query);

  const where = filtroArtigoPublicado(categoria);

  const [data, total] = await Promise.all([
    prisma.tabelaArtigoHub.findMany({
      where,
      orderBy: { dataPublicacao: 'desc' },
      skip,
      take: perPage,
    }),
    prisma.tabelaArtigoHub.count({ where }),
  ]);

  return res.json({
    data,
    meta: { currentPage: page, perPage, total, lastPage: Math.ceil(total / perPage) },
  });
});

publicRouter.get('/conteudo/artigos/:slug', async (req, res) => {
  const agora = new Date();
  const artigo = await prisma.tabelaArtigoHub.findFirst({
    where: {
      slugUrl: req.params.slug,
      publicado: true,
      dataPublicacao: { lte: agora },
    },
  });
  if (!artigo) return res.status(404).json({ message: 'Artigo não encontrado' });

  await prisma.tabelaArtigoHub.update({
    where: { idArtigo: artigo.idArtigo },
    data: { totalLeituras: { increment: 1 } },
  });

  return res.json({ data: artigo });
});

publicRouter.get('/conteudo/carrossel', async (_req, res) => {
  const agora = new Date();
  const itens = await prisma.tabelaCarrosselDestaque.findMany({
    where: {
      ativo: true,
      OR: [
        { dataInicio: null, dataFim: null },
        { dataInicio: { lte: agora }, dataFim: { gte: agora } },
        { dataInicio: { lte: agora }, dataFim: null },
      ],
    },
    orderBy: { ordem: 'asc' },
  });
  return res.json({ data: itens });
});

/** Métricas públicas do hub — artigos/vídeos do CMS + redes institucionais */
publicRouter.get('/conteudo/hub-metricas', async (_req, res) => {
  const agora = new Date();
  const basePublicado = { publicado: true, dataPublicacao: { lte: agora } };

  const [artigosPublicados, videosEntrevistas, clientesPublicaveis] = await Promise.all([
    prisma.tabelaArtigoHub.count({
      where: {
        ...basePublicado,
        tipoMidia: { in: ['artigo', 'relatorio'] },
      },
    }),
    prisma.tabelaArtigoHub.count({
      where: {
        ...basePublicado,
        OR: [
          { tipoMidia: { in: ['video', 'entrevista'] } },
          {
            AND: [
              { videoYoutubeId: { not: null } },
              { NOT: { videoYoutubeId: '' } },
            ],
          },
        ],
      },
    }),
    prisma.tabelaCliente.count({ where: { publicavel: true } }),
  ]);

  // Piso institucional (histórico Acme) — nunca exibir abaixo de 900
  const redesPiso = Math.max(
    900,
    Number(process.env.HUB_METRICAS_REDES_MINIMO || 900) || 900,
  );
  const redesAtendidas = Math.max(redesPiso, clientesPublicaveis);

  return res.json({
    data: {
      decadasAtuacao: 2,
      artigosPublicados,
      videosEntrevistas,
      redesAtendidas,
    },
  });
});

publicRouter.get('/conteudo/parceiros', async (_req, res) => {
  const data = await prisma.tabelaParceiro.findMany({
    where: { ativo: true },
    orderBy: { ordemExibicao: 'asc' },
  });
  return res.json({ data });
});

publicRouter.get('/conteudo/clientes', async (_req, res) => {
  const data = await prisma.tabelaCliente.findMany({
    where: { publicavel: true },
    orderBy: { dataCriacao: 'desc' },
  });
  return res.json({ data });
});

publicRouter.get('/conteudo/cases', async (_req, res) => {
  const data = await prisma.tabelaCaseSucesso.findMany({
    where: { publicavel: true },
    orderBy: { dataCriacao: 'desc' },
  });
  return res.json({ data });
});

publicRouter.get('/conteudo/educacao', async (_req, res) => {
  const data = await prisma.tabelaPrioridadeEducacao.findMany({
    where: { ativo: true },
    orderBy: { numeroOrdem: 'asc' },
  });
  return res.json({ data });
});

publicRouter.get('/conteudo/instagram', async (_req, res) => {
  const cache = await prisma.tabelaMidiaSocialCache.findMany({
    where: { plataforma: 'instagram' },
    orderBy: { dataAtualizacao: 'desc' },
    take: 12,
  });
  return res.json({ data: cache.map((c) => c.payloadJson) });
});

publicRouter.get('/sitemap.xml', async (_req, res) => {
  const agora = new Date();
  const artigos = await prisma.tabelaArtigoHub.findMany({
    where: { publicado: true, dataPublicacao: { lte: agora } },
    select: { slugUrl: true, dataPublicacao: true },
    orderBy: { dataPublicacao: 'desc' },
  });

  const paginasEstaticas: { loc: string; priority: string; changefreq: string; lastmod?: string }[] = [
    { loc: `${FRONTEND_URL}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${FRONTEND_URL}/institucional`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${FRONTEND_URL}/parceiros`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${FRONTEND_URL}/clientes`, priority: '0.8', changefreq: 'weekly' },
  ];

  const urlsArtigos = artigos.map((a) => ({
    loc: `${FRONTEND_URL}/hub/${a.slugUrl}`,
    lastmod: a.dataPublicacao.toISOString().slice(0, 10),
    priority: '0.7',
    changefreq: 'monthly',
  }));

  const todas = [...paginasEstaticas, ...urlsArtigos];
  const xmlEscape = (valor: string) =>
    valor
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${todas
  .map(
    (u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${xmlEscape(u.lastmod)}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.send(xml);
});

async function carregarLinkAcessoAtivo(token: string) {
  const link = await prisma.tabelaLinkDirecionado.findUnique({
    where: { codigoToken: token },
  });

  if (!link || link.statusAcesso !== 'ativo') {
    return { ok: false as const, status: 404 as const, message: 'Link não encontrado ou expirado' };
  }

  if (link.dataExpiracao && link.dataExpiracao < new Date()) {
    await prisma.tabelaLinkDirecionado.update({
      where: { idLink: link.idLink },
      data: { statusAcesso: 'expirado' },
    });
    return { ok: false as const, status: 410 as const, message: 'Link expirado' };
  }

  return { ok: true as const, link };
}

/** Metadados do link (sem contar visualização — o front registra via POST). */
publicRouter.get('/acesso/:token', async (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const resultado = await carregarLinkAcessoAtivo(req.params.token);
  if (!resultado.ok) {
    return res.status(resultado.status).json({ message: resultado.message });
  }
  return res.json({ data: resultado.link });
});

/**
 * Endpoint do QR Code: registra o scan e redireciona com HTTP 302.
 * Não depende de JavaScript no celular — fluxo mais confiável para scanners.
 */
publicRouter.get('/acesso/:token/ir', async (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  const resultado = await carregarLinkAcessoAtivo(req.params.token);
  if (!resultado.ok) {
    return res.status(resultado.status).type('html').send(`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"/><title>Link inválido</title></head>
<body style="font-family:sans-serif;padding:2rem;background:#F8F7F4;color:#0B1526">
  <h1>Link inválido ou expirado</h1>
  <p><a href="${FRONTEND_URL}/">Voltar ao site</a></p>
</body></html>`);
  }

  const { link } = resultado;

  try {
    await prisma.$transaction([
      prisma.tabelaLinkDirecionado.update({
        where: { idLink: link.idLink },
        data: { visualizacoesRegistradas: { increment: 1 } },
      }),
      prisma.tabelaLinkVisualizacao.create({
        data: {
          idLink: link.idLink,
          ipOrigem: req.ip,
          userAgent: req.headers['user-agent']?.slice(0, 255),
        },
      }),
    ]);
  } catch (e) {
    console.error('[acesso/ir] falha ao registrar visualização:', e);
  }

  if (link.urlRedirecionamento) {
    return res.redirect(302, link.urlRedirecionamento);
  }

  // Sem URL externa: landing interna (já contabilizado — front não recontará com ?v=1)
  return res.redirect(302, `${montarUrlAcesso(link.codigoToken)}?v=1`);
});

/** Registra scan/abertura do QR ou do link (métricas reais). */
publicRouter.post('/acesso/:token/visualizacao', async (req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const resultado = await carregarLinkAcessoAtivo(req.params.token);
  if (!resultado.ok) {
    return res.status(resultado.status).json({ message: resultado.message });
  }

  const { link } = resultado;

  await prisma.$transaction([
    prisma.tabelaLinkDirecionado.update({
      where: { idLink: link.idLink },
      data: { visualizacoesRegistradas: { increment: 1 } },
    }),
    prisma.tabelaLinkVisualizacao.create({
      data: {
        idLink: link.idLink,
        ipOrigem: req.ip,
        userAgent: req.headers['user-agent']?.slice(0, 255),
      },
    }),
  ]);

  return res.status(201).json({
    data: {
      registrado: true,
      urlRedirecionamento: link.urlRedirecionamento ?? null,
    },
  });
});

const leadSchema = z.object({
  nomeCompleto: z.string().optional(),
  emailContato: z.string().email(),
  telefone: z.string().optional(),
  orgaoInteresse: z.string().optional(),
  origemCaptacao: z.string().default('popup'),
  consentimentoLgpd: z.boolean(),
  recaptchaToken: z.string().optional(),
});

publicRouter.post('/leads', async (req, res) => {
  try {
    const dados = leadSchema.parse(req.body);
    if (!dados.consentimentoLgpd) {
      return res.status(422).json({ success: false, message: 'Consentimento LGPD obrigatório' });
    }

    await verificarRecaptcha(dados.recaptchaToken, req.ip);

    const { recaptchaToken: _, ...leadData } = dados;
    const lead = await prisma.tabelaLeadCaptacao.create({ data: leadData });

    try {
      await notificarInstitucional(
        'Novo lead capturado — Portal Acme',
        `<p><strong>${htmlSeguroParaEmail(lead.nomeCompleto || 'Sem nome')}</strong> — ${htmlSeguroParaEmail(lead.emailContato)}</p>
         <p>Origem: ${htmlSeguroParaEmail(lead.origemCaptacao || '')}</p>`
      );
    } catch (emailErr) {
      // Lead já foi gravado; e-mail institucional não deve impedir o cadastro público
      console.error('[api] Falha ao notificar lead por e-mail:', emailErr);
    }

    return res.status(201).json({ success: true, message: 'Lead registrado com sucesso', data: { idLead: lead.idLead } });
  } catch (e) {
    if (e instanceof Error && e.message.includes('reCAPTCHA')) {
      return res.status(422).json({ success: false, message: e.message });
    }
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

const contatoSchema = z.object({
  nomeRemetente: z.string().min(2),
  emailRemetente: z.string().email(),
  assunto: z.string().min(3),
  mensagem: z.string().min(10),
  recaptchaToken: z.string().optional(),
});

publicRouter.post('/contato', async (req, res) => {
  try {
    const dados = contatoSchema.parse(req.body);
    await verificarRecaptcha(dados.recaptchaToken, req.ip);
    const { recaptchaToken: _, ...contatoData } = dados;
    const contato = await prisma.tabelaContatoInstitucional.create({ data: contatoData });

    await notificarInstitucional(
      `[Contato] ${dados.assunto}`,
      `<p><strong>${htmlSeguroParaEmail(dados.nomeRemetente)}</strong> (${htmlSeguroParaEmail(dados.emailRemetente)})</p><p>${htmlSeguroParaEmail(dados.mensagem)}</p>`
    );

    return res.status(201).json({ success: true, message: 'Mensagem enviada com sucesso', data: { idContato: contato.idContato } });
  } catch (e) {
    if (e instanceof Error && e.message.includes('reCAPTCHA')) {
      return res.status(422).json({ success: false, message: e.message });
    }
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

const propostaSchema = z.object({
  nomeCliente: z.string().min(2),
  emailContato: z.string().email(),
  orgaoInteresse: z.string().optional(),
  vertical: z.string().default('educacao360'),
  finalidade: z.string().optional(),
  mensagem: z.string().optional(),
  recaptchaToken: z.string().optional(),
});

publicRouter.post('/propostas/gerar-pdf', async (req, res) => {
  try {
    const dados = propostaSchema.parse(req.body);
    await verificarRecaptcha(dados.recaptchaToken, req.ip);
    const { recaptchaToken: _, ...pdfDados } = dados;

    const queue = getPdfQueue();
    if (queue && redisDisponivel()) {
      await queue.add('gerar-proposta', { tipo: 'proposta', dados: pdfDados });
      return res.status(202).json({
        success: true,
        enfileirado: true,
        message: 'Proposta enfileirada — você receberá o PDF por e-mail em instantes',
      });
    }

    await processarJobPdf({ tipo: 'proposta', dados: pdfDados });
    return res.status(201).json({ success: true, message: 'Proposta gerada e enviada por e-mail' });
  } catch (e) {
    if (e instanceof Error && e.message.includes('reCAPTCHA')) {
      return res.status(422).json({ success: false, message: e.message });
    }
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

const dossieSchema = z.object({
  nomeCliente: z.string().min(2),
  emailContato: z.string().email(),
  caseInteresse: z.string().optional(),
  recaptchaToken: z.string().optional(),
});

publicRouter.post('/dossie/solicitar', async (req, res) => {
  try {
    const dados = dossieSchema.parse(req.body);
    await verificarRecaptcha(dados.recaptchaToken, req.ip);
    const { recaptchaToken: _, ...pdfDados } = dados;

    const queue = getPdfQueue();
    if (queue && redisDisponivel()) {
      await queue.add('gerar-dossie', { tipo: 'dossie', dados: pdfDados });
      return res.status(202).json({
        success: true,
        enfileirado: true,
        message: 'Dossiê enfileirado — você receberá o PDF por e-mail em instantes',
      });
    }

    await processarJobPdf({ tipo: 'dossie', dados: pdfDados });
    return res.status(201).json({ success: true, message: 'Dossiê enviado por e-mail' });
  } catch (e) {
    if (e instanceof Error && e.message.includes('reCAPTCHA')) {
      return res.status(422).json({ success: false, message: e.message });
    }
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

publicRouter.post('/newsletter/inscrever', async (req, res) => {
  try {
    const schema = z.object({
      emailInscrito: z.string().email(),
      nomeOpcional: z.string().optional(),
      perfilSegmento: z.string().optional(),
      recaptchaToken: z.string().optional(),
    });
    const dados = schema.parse(req.body);
    await verificarRecaptcha(dados.recaptchaToken, req.ip);
    const { recaptchaToken: _, ...inscricaoData } = dados;

    const inscrito = await prisma.tabelaNewsletterInscrito.upsert({
      where: { emailInscrito: inscricaoData.emailInscrito },
      create: { ...inscricaoData, ativo: true },
      update: { ativo: true, nomeOpcional: inscricaoData.nomeOpcional },
    });

    return res.status(201).json({ success: true, message: 'Inscrição realizada', data: { idInscrito: inscrito.idInscrito } });
  } catch (e) {
    if (e instanceof Error && e.message.includes('reCAPTCHA')) {
      return res.status(422).json({ success: false, message: e.message });
    }
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

publicRouter.get('/newsletter/descadastrar/:token', async (req, res) => {
  const inscrito = await prisma.tabelaNewsletterInscrito.findUnique({
    where: { tokenDescadastro: req.params.token },
  });
  if (!inscrito) return res.status(404).json({ message: 'Token inválido' });

  await prisma.tabelaNewsletterInscrito.update({
    where: { idInscrito: inscrito.idInscrito },
    data: { ativo: false },
  });

  return res.redirect(`${FRONTEND_URL}/?newsletter=descadastrado`);
});

export { FRONTEND_URL };
