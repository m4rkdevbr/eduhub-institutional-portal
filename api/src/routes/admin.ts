import { Router } from 'express';
import { z } from 'zod';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, enforcePermissaoAdminRota, requireEquipeInterna } from '../lib/jwt.js';
import { enviarEmail } from '../lib/email.js';
import { executarDisparoCampanha, statusInicialCampanha } from '../services/newsletterDisparo.js';
import { sanitizarConteudoArtigo, sanitizarHtmlConteudo } from '../lib/sanitizeHtml.js';
import { buscarPostsInstagramGraph, sincronizarCacheInstagram } from '../lib/instagramGraph.js';
import { registrarRotasUsuariosAdmin } from './adminUsuarios.js';
import { MIDIA_UPLOAD_MAX_BYTES, MIDIA_UPLOAD_MAX_MB } from '../constants/uploadMidia.js';
import { montarUrlAcesso, montarUrlQrRedirect, normalizarUrlRedirecionamento } from '../lib/urlRedirecionamento.js';

export const adminRouter = Router();
adminRouter.use(authMiddleware);
adminRouter.use(requireEquipeInterna());
adminRouter.use(enforcePermissaoAdminRota());

const categoriasHub = ['neurodivergencia', 'saudeMentalAura', 'gestaoEvidencias', 'politicasBncc'] as const;
const tiposMidiaHub = ['artigo', 'entrevista', 'relatorio', 'video'] as const;

const urlMidiaOuHttp = z
  .string()
  .max(2000)
  .refine((v) => {
    if (!v) return true;
    if (v.startsWith('/midias/') && !v.includes('..')) return true;
    try {
      const u = new URL(v);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL de mídia inválida')
  .nullable()
  .optional();

const artigoSchema = z.object({
  titulo: z.string().min(1),
  slugUrl: z.string().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, 'Slug inválido'),
  categoria: z.enum(categoriasHub),
  tempoLeituraMinutos: z.number().int().min(1).optional(),
  dataPublicacao: z.string().datetime().optional(),
  autorNome: z.string().min(1),
  autorCargo: z.string().optional().nullable(),
  resumoExecutivo: z.string().min(1),
  conteudoFormatado: z.array(z.string()).optional(),
  destaqueCitacao: z.string().optional().nullable(),
  tagsSeo: z.array(z.string()).optional(),
  tipoMidia: z.enum(tiposMidiaHub).optional(),
  imagemCapaUrl: urlMidiaOuHttp,
  fotoAutorUrl: urlMidiaOuHttp,
  videoYoutubeId: z
    .string()
    .max(500)
    .optional()
    .nullable()
    .refine((v) => {
      if (!v) return true;
      if (/^[a-zA-Z0-9_-]{11}$/.test(v)) return true;
      if (v.startsWith('/midias/') && !v.includes('..')) return true;
      try {
        const host = new URL(v).hostname.replace(/^www\./, '');
        return host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com';
      } catch {
        return false;
      }
    }, 'ID ou URL de vídeo inválido'),
  publicado: z.boolean().optional(),
});

function normalizarCamposMidia(data: Record<string, unknown>) {
  for (const chave of ['imagemCapaUrl', 'fotoAutorUrl', 'videoYoutubeId', 'autorCargo', 'destaqueCitacao'] as const) {
    if (chave in data && (data[chave] === '' || data[chave] === undefined)) {
      data[chave] = null;
    }
  }
  return data;
}

function parseArtigoBody(body: unknown) {
  const parsed = artigoSchema.parse(body);
  const data: Record<string, unknown> = normalizarCamposMidia({ ...parsed });
  if (parsed.dataPublicacao) {
    data.dataPublicacao = new Date(parsed.dataPublicacao);
  }
  if (parsed.conteudoFormatado) {
    data.conteudoFormatado = sanitizarConteudoArtigo(parsed.conteudoFormatado);
  }
  return data;
}

function parseArtigoBodyPartial(body: unknown) {
  const parsed = artigoSchema.partial().parse(body);
  const data: Record<string, unknown> = normalizarCamposMidia({ ...parsed });
  if (parsed.dataPublicacao) {
    data.dataPublicacao = new Date(parsed.dataPublicacao);
  }
  if (parsed.conteudoFormatado) {
    data.conteudoFormatado = sanitizarConteudoArtigo(parsed.conteudoFormatado);
  }
  return data;
}

const carrosselSchema = z.object({
  tipoItem: z.enum(['noticia', 'video', 'artigo']),
  idReferencia: z.string().optional().nullable(),
  tituloExibicao: z.string().min(1),
  subtitulo: z.string().optional().nullable(),
  imagemUrl: z.string().optional().nullable(),
  linkUrl: z.string().optional().nullable(),
  ordem: z.number().int().optional(),
  ativo: z.boolean().optional(),
  dataInicio: z.string().datetime().optional().nullable(),
  dataFim: z.string().datetime().optional().nullable(),
});

function parseCarrosselBody(body: unknown) {
  const parsed = carrosselSchema.parse(body);
  const data: Record<string, unknown> = { ...parsed };
  if (parsed.dataInicio) data.dataInicio = new Date(parsed.dataInicio);
  else if (parsed.dataInicio === null) data.dataInicio = null;
  if (parsed.dataFim) data.dataFim = new Date(parsed.dataFim);
  else if (parsed.dataFim === null) data.dataFim = null;
  return data;
}

function parseCarrosselBodyPartial(body: unknown) {
  const parsed = carrosselSchema.partial().parse(body);
  const data: Record<string, unknown> = { ...parsed };
  if (parsed.dataInicio) data.dataInicio = new Date(parsed.dataInicio);
  else if (parsed.dataInicio === null) data.dataInicio = null;
  if (parsed.dataFim) data.dataFim = new Date(parsed.dataFim);
  else if (parsed.dataFim === null) data.dataFim = null;
  return data;
}

const hubMidiasDir = path.join(process.cwd(), '..', 'public', 'midias', 'hub', 'cms');
fs.mkdirSync(hubMidiasDir, { recursive: true });

const EXT_PERMITIDAS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm']);
const MIME_PERMITIDOS = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
]);

const uploadMidia = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, hubMidiasDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const extSafe = EXT_PERMITIDAS.has(ext) ? ext : '.jpg';
      cb(null, `${Date.now()}-${uuidv4().slice(0, 8)}${extSafe}`);
    },
  }),
  limits: { fileSize: MIDIA_UPLOAD_MAX_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeOk = MIME_PERMITIDOS.has(file.mimetype) && EXT_PERMITIDAS.has(ext);
    if (mimeOk) {
      cb(null, true);
      return;
    }
    cb(new Error('Apenas imagens ou vídeos permitidos (jpg, png, webp, gif, mp4, webm)'));
  },
});

adminRouter.post('/midias/upload', (req, res) => {
  uploadMidia.single('arquivo')(req, res, (err: unknown) => {
    if (err) {
      const message =
        err instanceof multer.MulterError
          ? err.code === 'LIMIT_FILE_SIZE'
            ? `Arquivo excede ${MIDIA_UPLOAD_MAX_MB} MB`
            : err.message
          : err instanceof Error
            ? err.message
            : 'Erro no upload';
      return res.status(400).json({ message });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Arquivo não enviado' });
    }
    const url = `/midias/hub/cms/${req.file.filename}`;
    return res.status(201).json({ data: { url, nomeArquivo: req.file.filename } });
  });
});

adminRouter.get('/midias', async (_req, res) => {
  const arquivos = fs.readdirSync(hubMidiasDir).filter((f) => !f.startsWith('.'));
  const data = arquivos
    .map((nomeArquivo) => {
      const caminho = path.join(hubMidiasDir, nomeArquivo);
      const stat = fs.statSync(caminho);
      return {
        nomeArquivo,
        url: `/midias/hub/cms/${nomeArquivo}`,
        tamanhoBytes: stat.size,
        dataModificacao: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.dataModificacao.localeCompare(a.dataModificacao));
  return res.json({ data });
});

adminRouter.delete('/midias/:nomeArquivo', async (req, res) => {
  const nomeArquivo = path.basename(req.params.nomeArquivo);
  const caminho = path.join(hubMidiasDir, nomeArquivo);
  if (!fs.existsSync(caminho)) {
    return res.status(404).json({ message: 'Arquivo não encontrado' });
  }
  fs.unlinkSync(caminho);
  return res.status(204).send();
});

adminRouter.get('/artigos', async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const perPage = Math.min(50, Math.max(5, Number(req.query.per_page || 15)));
  const busca = String(req.query.busca || '').trim();

  const where = busca
    ? {
        OR: [
          { titulo: { contains: busca } },
          { slugUrl: { contains: busca } },
        ],
      }
    : {};

  const [data, total] = await Promise.all([
    prisma.tabelaArtigoHub.findMany({
      where,
      orderBy: { dataPublicacao: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.tabelaArtigoHub.count({ where }),
  ]);

  return res.json({
    data,
    meta: {
      current_page: page,
      per_page: perPage,
      total,
      last_page: Math.max(1, Math.ceil(total / perPage)),
    },
  });
});

adminRouter.post('/artigos', async (req, res) => {
  try {
    const data = parseArtigoBody(req.body);
    const item = await prisma.tabelaArtigoHub.create({ data: data as never });
    return res.status(201).json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.put('/artigos/:id', async (req, res) => {
  try {
    const data = parseArtigoBodyPartial(req.body);
    const item = await prisma.tabelaArtigoHub.update({ where: { idArtigo: req.params.id }, data: data as never });
    return res.json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.delete('/artigos/:id', async (req, res) => {
  await prisma.tabelaArtigoHub.delete({ where: { idArtigo: req.params.id } });
  return res.status(204).send();
});

adminRouter.get('/artigos/preview/:slug', async (req, res) => {
  const artigo = await prisma.tabelaArtigoHub.findFirst({
    where: { slugUrl: req.params.slug },
  });
  if (!artigo) return res.status(404).json({ message: 'Artigo não encontrado' });
  return res.json({ data: artigo, preview: true });
});

// --- Parceiros ---
function normalizarCamposNullable(data: Record<string, unknown>, chaves: string[]) {
  for (const chave of chaves) {
    if (chave in data && (data[chave] === '' || data[chave] === undefined)) {
      data[chave] = null;
    }
  }
  return data;
}

const strOpcionalNull = z.string().max(2000).nullable().optional();

adminRouter.get('/parceiros', async (_req, res) => {
  const data = await prisma.tabelaParceiro.findMany({ orderBy: { ordemExibicao: 'asc' } });
  return res.json({ data });
});

adminRouter.post('/parceiros', async (req, res) => {
  try {
    const schema = z.object({
      nomeParceiro: z.string().min(1),
      descricaoCurta: strOpcionalNull,
      logoUrl: strOpcionalNull,
      siteUrl: strOpcionalNull,
      ordemExibicao: z.number().optional(),
      ativo: z.boolean().optional(),
    });
    const data = normalizarCamposNullable({ ...schema.parse(req.body) }, [
      'descricaoCurta',
      'logoUrl',
      'siteUrl',
    ]);
    const item = await prisma.tabelaParceiro.create({ data: data as never });
    return res.status(201).json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.put('/parceiros/:id', async (req, res) => {
  try {
    const schema = z.object({
      nomeParceiro: z.string().min(1).optional(),
      descricaoCurta: strOpcionalNull,
      logoUrl: strOpcionalNull,
      siteUrl: strOpcionalNull,
      ordemExibicao: z.number().optional(),
      ativo: z.boolean().optional(),
    });
    const data = normalizarCamposNullable({ ...schema.parse(req.body) }, [
      'descricaoCurta',
      'logoUrl',
      'siteUrl',
    ]);
    const item = await prisma.tabelaParceiro.update({
      where: { idParceiro: req.params.id },
      data: data as never,
    });
    return res.json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.delete('/parceiros/:id', async (req, res) => {
  await prisma.tabelaParceiro.delete({ where: { idParceiro: req.params.id } });
  return res.status(204).send();
});

// --- Prioridades Educação 360° ---
const prioridadeEducacaoSchema = z.object({
  numeroOrdem: z.number().int().min(1),
  titulo: z.string().min(1),
  subtitulo: strOpcionalNull,
  desafioGestaoPublica: strOpcionalNull,
  solucaoProposta: strOpcionalNull,
  indicadoresImpacto: z.array(z.string()).optional(),
  normaLegalReferencia: strOpcionalNull,
  tagDestaque: strOpcionalNull,
  iconeNome: strOpcionalNull,
  imagemIlustrativaUrl: strOpcionalNull,
  ativo: z.boolean().optional(),
});

adminRouter.get('/educacao', async (_req, res) => {
  const data = await prisma.tabelaPrioridadeEducacao.findMany({ orderBy: { numeroOrdem: 'asc' } });
  return res.json({ data });
});

adminRouter.post('/educacao', async (req, res) => {
  try {
    const dados = normalizarCamposNullable({ ...prioridadeEducacaoSchema.parse(req.body) }, [
      'subtitulo',
      'desafioGestaoPublica',
      'solucaoProposta',
      'normaLegalReferencia',
      'tagDestaque',
      'iconeNome',
      'imagemIlustrativaUrl',
    ]);
    const item = await prisma.tabelaPrioridadeEducacao.create({ data: dados as never });
    return res.status(201).json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.put('/educacao/:id', async (req, res) => {
  try {
    const dados = normalizarCamposNullable({ ...prioridadeEducacaoSchema.partial().parse(req.body) }, [
      'subtitulo',
      'desafioGestaoPublica',
      'solucaoProposta',
      'normaLegalReferencia',
      'tagDestaque',
      'iconeNome',
      'imagemIlustrativaUrl',
    ]);
    const item = await prisma.tabelaPrioridadeEducacao.update({
      where: { idPrioridade: req.params.id },
      data: dados as never,
    });
    return res.json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.delete('/educacao/:id', async (req, res) => {
  await prisma.tabelaPrioridadeEducacao.delete({ where: { idPrioridade: req.params.id } });
  return res.status(204).send();
});

// --- Clientes ---
adminRouter.get('/clientes', async (_req, res) => {
  const data = await prisma.tabelaCliente.findMany({ orderBy: { dataCriacao: 'desc' } });
  return res.json({ data });
});

adminRouter.post('/clientes', async (req, res) => {
  try {
    const schema = z.object({
      nomeCliente: z.string().min(1),
      tipoEntidade: z.string().min(1),
      localizacao: strOpcionalNull,
      uf: strOpcionalNull,
      logoUrl: strOpcionalNull,
      publicavel: z.boolean().optional(),
    });
    const data = normalizarCamposNullable({ ...schema.parse(req.body) }, ['localizacao', 'uf', 'logoUrl']);
    const item = await prisma.tabelaCliente.create({ data: data as never });
    return res.status(201).json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.put('/clientes/:id', async (req, res) => {
  try {
    const schema = z.object({
      nomeCliente: z.string().min(1).optional(),
      tipoEntidade: z.string().min(1).optional(),
      localizacao: strOpcionalNull,
      uf: strOpcionalNull,
      logoUrl: strOpcionalNull,
      publicavel: z.boolean().optional(),
    });
    const data = normalizarCamposNullable({ ...schema.parse(req.body) }, ['localizacao', 'uf', 'logoUrl']);
    const item = await prisma.tabelaCliente.update({
      where: { idCliente: req.params.id },
      data: data as never,
    });
    return res.json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.delete('/clientes/:id', async (req, res) => {
  try {
    await prisma.tabelaCaseSucesso.updateMany({
      where: { idCliente: req.params.id },
      data: { idCliente: null },
    });
    await prisma.tabelaCliente.delete({ where: { idCliente: req.params.id } });
    return res.status(204).send();
  } catch (e) {
    return res.status(500).json({
      message: e instanceof Error ? e.message : 'Erro ao excluir cliente',
    });
  }
});

// --- Cases ---
adminRouter.get('/cases', async (_req, res) => {
  const data = await prisma.tabelaCaseSucesso.findMany({ orderBy: { dataCriacao: 'desc' } });
  return res.json({ data });
});

adminRouter.post('/cases', async (req, res) => {
  try {
    const schema = z.object({
      idCliente: strOpcionalNull,
      clienteNome: z.string().min(1),
      tipoEntidade: z.string().min(1),
      localizacao: strOpcionalNull,
      anoInicio: strOpcionalNull,
      escopoGeral: z.string().min(1),
      destaqueMetrico: strOpcionalNull,
      descricaoContida: strOpcionalNull,
      modalidadeContratacao: strOpcionalNull,
      statusAta: z.string().optional(),
      imagemCapaUrl: strOpcionalNull,
      publicavel: z.boolean().optional(),
    });
    const data = normalizarCamposNullable({ ...schema.parse(req.body) }, [
      'idCliente',
      'localizacao',
      'anoInicio',
      'destaqueMetrico',
      'descricaoContida',
      'modalidadeContratacao',
      'imagemCapaUrl',
    ]);
    const item = await prisma.tabelaCaseSucesso.create({ data: data as never });
    return res.status(201).json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.put('/cases/:id', async (req, res) => {
  try {
    const schema = z.object({
      idCliente: strOpcionalNull,
      clienteNome: z.string().min(1).optional(),
      tipoEntidade: z.string().min(1).optional(),
      localizacao: strOpcionalNull,
      anoInicio: strOpcionalNull,
      escopoGeral: z.string().min(1).optional(),
      destaqueMetrico: strOpcionalNull,
      descricaoContida: strOpcionalNull,
      modalidadeContratacao: strOpcionalNull,
      statusAta: z.string().optional(),
      imagemCapaUrl: strOpcionalNull,
      publicavel: z.boolean().optional(),
    });
    const data = normalizarCamposNullable({ ...schema.parse(req.body) }, [
      'idCliente',
      'localizacao',
      'anoInicio',
      'destaqueMetrico',
      'descricaoContida',
      'modalidadeContratacao',
      'imagemCapaUrl',
    ]);
    const item = await prisma.tabelaCaseSucesso.update({
      where: { idCaso: req.params.id },
      data: data as never,
    });
    return res.json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.delete('/cases/:id', async (req, res) => {
  await prisma.tabelaCaseSucesso.delete({ where: { idCaso: req.params.id } });
  return res.status(204).send();
});

// --- Carrossel ---
adminRouter.get('/carrossel', async (_req, res) => {
  const data = await prisma.tabelaCarrosselDestaque.findMany({ orderBy: { ordem: 'asc' } });
  return res.json({ data });
});

adminRouter.post('/carrossel', async (req, res) => {
  try {
    const data = parseCarrosselBody(req.body);
    const item = await prisma.tabelaCarrosselDestaque.create({ data: data as never });
    return res.status(201).json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.put('/carrossel/:id', async (req, res) => {
  try {
    const data = parseCarrosselBodyPartial(req.body);
    const item = await prisma.tabelaCarrosselDestaque.update({
      where: { idDestaque: req.params.id },
      data: data as never,
    });
    return res.json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.delete('/carrossel/:id', async (req, res) => {
  await prisma.tabelaCarrosselDestaque.delete({ where: { idDestaque: req.params.id } });
  return res.status(204).send();
});

// --- Links direcionados ---
adminRouter.get('/links-direcionados', async (_req, res) => {
  const data = await prisma.tabelaLinkDirecionado.findMany({ orderBy: { dataCriacao: 'desc' } });
  return res.json({ data });
});

adminRouter.get('/links-direcionados/analytics', async (_req, res) => {
  const agora = new Date();
  const inicioHoje = new Date(agora);
  inicioHoje.setHours(0, 0, 0, 0);
  const seteDiasAtras = new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000);

  const links = await prisma.tabelaLinkDirecionado.findMany({
    select: {
      idLink: true,
      nomeClienteAlvo: true,
      codigoToken: true,
      urlCompleta: true,
      urlRedirecionamento: true,
      visualizacoesRegistradas: true,
      statusAcesso: true,
      verticalEscolhida: true,
      dataCriacao: true,
      visualizacoes: {
        select: { ipOrigem: true, dataVisualizacao: true },
        orderBy: { dataVisualizacao: 'desc' },
      },
    },
    orderBy: { visualizacoesRegistradas: 'desc' },
  });

  const data = links.map((link) => {
    const eventos = link.visualizacoes;
    const ips = eventos.map((v) => v.ipOrigem).filter((ip): ip is string => Boolean(ip));
    const ipsUnicos = new Set(ips).size;
    const viewsHoje = eventos.filter((v) => v.dataVisualizacao >= inicioHoje).length;
    const views7d = eventos.filter((v) => v.dataVisualizacao >= seteDiasAtras).length;
    const totalEventos = eventos.length;
    // Fonte de verdade: eventos gravados; contador denormalizado pode divergir em seeds antigos
    const totalViews = Math.max(link.visualizacoesRegistradas, totalEventos);

    return {
      idLink: link.idLink,
      nomeClienteAlvo: link.nomeClienteAlvo,
      codigoToken: link.codigoToken,
      urlCompleta: link.urlCompleta,
      urlRedirecionamento: link.urlRedirecionamento,
      verticalEscolhida: link.verticalEscolhida,
      statusAcesso: link.statusAcesso,
      dataCriacao: link.dataCriacao,
      visualizacoesRegistradas: totalViews,
      totalEventos,
      ipsUnicos,
      viewsHoje,
      views7d,
      ultimaVisualizacao: eventos[0]?.dataVisualizacao ?? null,
      _count: { visualizacoes: totalEventos },
    };
  });

  const resumo = {
    totalLinks: data.length,
    linksAtivos: data.filter((l) => l.statusAcesso === 'ativo').length,
    totalViews: data.reduce((acc, l) => acc + l.visualizacoesRegistradas, 0),
    totalEventos: data.reduce((acc, l) => acc + l.totalEventos, 0),
    viewsHoje: data.reduce((acc, l) => acc + l.viewsHoje, 0),
    views7d: data.reduce((acc, l) => acc + l.views7d, 0),
    comRedirecionamento: data.filter((l) => Boolean(l.urlRedirecionamento)).length,
  };

  return res.json({ data, resumo });
});

adminRouter.post('/links-direcionados', async (req, res) => {
  const schema = z.object({
    nomeClienteAlvo: z.string().min(1),
    tipoOrgao: z.string().optional().nullable(),
    verticalEscolhida: z.string(),
    finalidadeAcesso: z.string(),
    contatoResponsavel: z.string().optional().nullable(),
    idCliente: z.string().optional().nullable(),
    dataExpiracao: z.string().optional().nullable(),
    urlRedirecionamento: z.string().optional().nullable(),
  });

  let dados;
  try {
    dados = schema.parse(req.body);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }

  let urlRedirecionamento: string | undefined;
  try {
    urlRedirecionamento = normalizarUrlRedirecionamento(dados.urlRedirecionamento);
  } catch (e) {
    return res.status(422).json({
      success: false,
      message: e instanceof Error ? e.message : 'URL de redirecionamento inválida',
    });
  }

  const codigoToken = `sch-${dados.verticalEscolhida.slice(0, 4)}-${uuidv4().replace(/-/g, '')}`;
  const urlCompleta = montarUrlAcesso(codigoToken);

  const item = await prisma.tabelaLinkDirecionado.create({
    data: {
      nomeClienteAlvo: dados.nomeClienteAlvo,
      tipoOrgao: dados.tipoOrgao ?? undefined,
      verticalEscolhida: dados.verticalEscolhida,
      finalidadeAcesso: dados.finalidadeAcesso,
      contatoResponsavel: dados.contatoResponsavel ?? undefined,
      idCliente: dados.idCliente ?? undefined,
      codigoToken,
      urlCompleta,
      urlRedirecionamento,
      dataExpiracao: dados.dataExpiracao ? new Date(dados.dataExpiracao) : undefined,
    },
  });
  return res.status(201).json({ data: item });
});

adminRouter.put('/links-direcionados/:id', async (req, res) => {
  const existente = await prisma.tabelaLinkDirecionado.findUnique({
    where: { idLink: req.params.id },
  });
  if (!existente) {
    return res.status(404).json({ message: 'Link não encontrado' });
  }

  const schema = z.object({
    nomeClienteAlvo: z.string().min(1).optional(),
    tipoOrgao: z.string().optional().nullable(),
    verticalEscolhida: z.string().optional(),
    finalidadeAcesso: z.string().optional(),
    contatoResponsavel: z.string().optional().nullable(),
    dataExpiracao: z.string().optional().nullable(),
    urlRedirecionamento: z.string().optional().nullable(),
    statusAcesso: z.enum(['ativo', 'expirado', 'pendente']).optional(),
  });

  let dados;
  try {
    dados = schema.parse(req.body);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }

  let urlRedirecionamento: string | null | undefined;
  if (dados.urlRedirecionamento !== undefined) {
    try {
      urlRedirecionamento = normalizarUrlRedirecionamento(dados.urlRedirecionamento) ?? null;
    } catch (e) {
      return res.status(422).json({
        success: false,
        message: e instanceof Error ? e.message : 'URL de redirecionamento inválida',
      });
    }
  }

  const item = await prisma.tabelaLinkDirecionado.update({
    where: { idLink: req.params.id },
    data: {
      ...(dados.nomeClienteAlvo !== undefined ? { nomeClienteAlvo: dados.nomeClienteAlvo } : {}),
      ...(dados.tipoOrgao !== undefined ? { tipoOrgao: dados.tipoOrgao } : {}),
      ...(dados.verticalEscolhida !== undefined ? { verticalEscolhida: dados.verticalEscolhida } : {}),
      ...(dados.finalidadeAcesso !== undefined ? { finalidadeAcesso: dados.finalidadeAcesso } : {}),
      ...(dados.contatoResponsavel !== undefined ? { contatoResponsavel: dados.contatoResponsavel } : {}),
      ...(dados.statusAcesso !== undefined ? { statusAcesso: dados.statusAcesso } : {}),
      ...(dados.dataExpiracao !== undefined
        ? { dataExpiracao: dados.dataExpiracao ? new Date(dados.dataExpiracao) : null }
        : {}),
      ...(urlRedirecionamento !== undefined ? { urlRedirecionamento } : {}),
    },
  });

  return res.json({ data: item });
});

adminRouter.delete('/links-direcionados/:id', async (req, res) => {
  try {
    await prisma.tabelaLinkDirecionado.delete({ where: { idLink: req.params.id } });
    return res.status(204).send();
  } catch {
    return res.status(404).json({ message: 'Link não encontrado' });
  }
});

adminRouter.get('/links-direcionados/:id/qrcode', async (req, res) => {
  const link = await prisma.tabelaLinkDirecionado.findUnique({ where: { idLink: req.params.id } });
  if (!link) return res.status(404).json({ message: 'Link não encontrado' });

  // QR aponta para endpoint de redirect HTTP (302) — conta métrica e vai ao destino sem depender de JS
  const alvoQr = montarUrlQrRedirect(link.codigoToken);
  const png = await QRCode.toBuffer(alvoQr, {
    width: 400,
    margin: 2,
    color: { dark: '#112038', light: '#FFFFFF' },
    errorCorrectionLevel: 'M',
  });

  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Content-Disposition', `inline; filename="qr-${link.codigoToken}.png"`);
  res.setHeader('Cache-Control', 'no-store');
  return res.send(png);
});

/** URL pública que o QR codifica (útil para testes sem baixar PNG). */
adminRouter.get('/links-direcionados/:id/url-qr', async (req, res) => {
  const link = await prisma.tabelaLinkDirecionado.findUnique({ where: { idLink: req.params.id } });
  if (!link) return res.status(404).json({ message: 'Link não encontrado' });
  return res.json({
    data: {
      urlQr: montarUrlQrRedirect(link.codigoToken),
      urlAcesso: montarUrlAcesso(link.codigoToken),
      urlRedirecionamento: link.urlRedirecionamento,
    },
  });
});

// --- Leads ---
adminRouter.get('/leads', async (_req, res) => {
  const data = await prisma.tabelaLeadCaptacao.findMany({ orderBy: { dataCaptacao: 'desc' } });
  return res.json({ data });
});

adminRouter.patch('/leads/:id/contactado', async (req, res) => {
  const item = await prisma.tabelaLeadCaptacao.update({
    where: { idLead: req.params.id },
    data: { foiContactado: true, observacoesInternas: req.body.observacoes },
  });
  return res.json({ data: item });
});

// --- Newsletter ---
adminRouter.get('/newsletter/campanhas', async (_req, res) => {
  const data = await prisma.tabelaNewsletterCampanha.findMany({ orderBy: { dataCriacao: 'desc' } });
  return res.json({ data });
});

adminRouter.post('/newsletter/campanhas', async (req, res) => {
  const schema = z.object({
    tituloInterno: z.string(),
    assuntoEmail: z.string(),
    corpoHtml: z.string(),
    segmentoPerfil: z.string().optional(),
    dataAgendamento: z.string().datetime().optional(),
  });
  const dados = schema.parse(req.body);
  const dataAgendamento = dados.dataAgendamento ? new Date(dados.dataAgendamento) : undefined;
  const item = await prisma.tabelaNewsletterCampanha.create({
    data: {
      tituloInterno: dados.tituloInterno,
      assuntoEmail: dados.assuntoEmail,
      corpoHtml: sanitizarHtmlConteudo(dados.corpoHtml),
      segmentoPerfil: dados.segmentoPerfil,
      dataAgendamento,
      statusCampanha: statusInicialCampanha(dataAgendamento),
      idUsuarioCriador: req.user!.idUsuario,
    },
  });
  return res.status(201).json({ data: item });
});

adminRouter.put('/newsletter/campanhas/:id', async (req, res) => {
  try {
    const schema = z.object({
      tituloInterno: z.string().optional(),
      assuntoEmail: z.string().optional(),
      corpoHtml: z.string().optional(),
      segmentoPerfil: z.string().optional().nullable(),
      dataAgendamento: z.string().datetime().optional().nullable(),
      statusCampanha: z.string().optional(),
    });
    const dados = schema.parse(req.body);
    const dataAgendamento =
      dados.dataAgendamento === null
        ? null
        : dados.dataAgendamento
          ? new Date(dados.dataAgendamento)
          : undefined;

    const statusCampanha =
      dados.statusCampanha ??
      (dataAgendamento instanceof Date ? statusInicialCampanha(dataAgendamento) : undefined);

    const item = await prisma.tabelaNewsletterCampanha.update({
      where: { idCampanha: req.params.id },
      data: {
        ...dados,
        corpoHtml: dados.corpoHtml ? sanitizarHtmlConteudo(dados.corpoHtml) : dados.corpoHtml,
        segmentoPerfil: dados.segmentoPerfil === null ? null : dados.segmentoPerfil,
        dataAgendamento,
        ...(statusCampanha ? { statusCampanha } : {}),
      },
    });
    return res.json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    throw e;
  }
});

adminRouter.delete('/newsletter/campanhas/:id', async (req, res) => {
  await prisma.tabelaNewsletterCampanha.delete({ where: { idCampanha: req.params.id } });
  return res.status(204).send();
});

adminRouter.post('/newsletter/campanhas/:id/disparar', async (req, res) => {
  try {
    const resultado = await executarDisparoCampanha(req.params.id);
    return res.json({
      success: true,
      enfileirado: resultado.enfileirado,
      message: resultado.enfileirado
        ? `${resultado.total} e-mails enfileirados (BullMQ)`
        : `${resultado.total} e-mails enviados (modo síncrono — configure REDIS_URL para fila)`,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Erro ao disparar';
    const status = msg.includes('não encontrada') ? 404 : 422;
    return res.status(status).json({ message: msg });
  }
});

adminRouter.post('/newsletter/campanhas/:id/agendar', async (req, res) => {
  try {
    const schema = z.object({ dataAgendamento: z.string().datetime() });
    const { dataAgendamento } = schema.parse(req.body);
    const quando = new Date(dataAgendamento);

    if (quando.getTime() <= Date.now()) {
      return res.status(422).json({ message: 'Data de agendamento deve ser futura' });
    }

    const item = await prisma.tabelaNewsletterCampanha.update({
      where: { idCampanha: req.params.id },
      data: { dataAgendamento: quando, statusCampanha: 'agendada' },
    });

    return res.json({
      success: true,
      message: `Campanha agendada para ${quando.toLocaleString('pt-BR')}`,
      data: item,
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return res.status(500).json({ message: String(e) });
  }
});

adminRouter.get('/newsletter/inscritos', async (_req, res) => {
  const data = await prisma.tabelaNewsletterInscrito.findMany({ orderBy: { dataInscricao: 'desc' } });
  return res.json({ data });
});

// --- Instagram cache sync ---
adminRouter.post('/instagram/sync', async (req, res) => {
  const postSchema = z.object({
    id: z.string().min(1).max(128),
    caption: z.string().max(2200).optional().default(''),
    mediaUrl: z.string().min(1).max(2000).refine((u) => !/^\s*(javascript|data|vbscript|file):/i.test(u)),
    permalink: z.string().min(1).max(2000).refine((u) => !/^\s*(javascript|data|vbscript|file):/i.test(u)),
  });
  const parsed = z.array(postSchema).max(25).safeParse(req.body.posts);
  if (!parsed.success) {
    return res.status(422).json({ message: 'Envie array posts válido' });
  }

  const total = await sincronizarCacheInstagram(parsed.data);
  return res.json({ success: true, total });
});

adminRouter.post('/instagram/graph-sync', async (req, res) => {
  try {
    const limite = Math.min(25, Number(req.body?.limite ?? 12));
    const posts = await buscarPostsInstagramGraph(limite);
    const total = await sincronizarCacheInstagram(posts);
    return res.json({ success: true, total, origem: 'graph-api' });
  } catch (e) {
    return res.status(502).json({
      message: e instanceof Error ? e.message : 'Falha ao sincronizar via Graph API',
    });
  }
});

// --- Documentos restritos upload metadata ---
const docsStorageDir = path.resolve(process.env.STORAGE_PATH || path.join(process.cwd(), 'storage'), 'documentos');
fs.mkdirSync(docsStorageDir, { recursive: true });

const EXT_DOCS = new Set(['.pdf']);
const MIME_DOCS = new Set(['application/pdf']);

const uploadDocumento = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, docsStorageDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const extSafe = EXT_DOCS.has(ext) ? ext : '.pdf';
      cb(null, `${Date.now()}-${uuidv4().slice(0, 8)}${extSafe}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeOk = MIME_DOCS.has(file.mimetype) && EXT_DOCS.has(ext);
    if (mimeOk) {
      cb(null, true);
      return;
    }
    cb(new Error('Apenas PDF permitido'));
  },
});

adminRouter.get('/documentos', async (_req, res) => {
  const data = await prisma.tabelaDocumentoRestrito.findMany({ orderBy: { dataUpload: 'desc' } });
  return res.json({ data });
});

adminRouter.post('/documentos/upload', (req, res) => {
  uploadDocumento.single('arquivo')(req, res, (err: unknown) => {
    if (err) {
      const message =
        err instanceof multer.MulterError
          ? err.code === 'LIMIT_FILE_SIZE'
            ? 'Arquivo excede o limite permitido'
            : err.message
          : err instanceof Error
            ? err.message
            : 'Erro no upload';
      return res.status(400).json({ message });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Arquivo não enviado' });
    }
    const caminhoRelativo = path.join('documentos', req.file.filename).replace(/\\/g, '/');
    const tamanhoArquivoMb = Number((req.file.size / (1024 * 1024)).toFixed(2));
    return res.status(201).json({
      data: {
        caminhoArquivoArmazenado: caminhoRelativo,
        nomeArquivo: req.file.filename,
        tamanhoArquivoMb,
        formatoExtensao: 'pdf',
      },
    });
  });
});

adminRouter.post('/documentos', async (req, res) => {
  try {
    const schema = z.object({
      codigoDocumento: z.string().min(2),
      titulo: z.string().min(3),
      categoriaDocumento: z.string().min(2),
      orgaoEmissor: z.string().optional(),
      numeroProcesso: z.string().optional(),
      caminhoArquivoArmazenado: z.string().min(3),
      tamanhoArquivoMb: z.number().optional(),
      formatoExtensao: z.string().optional(),
      nivelSigilo: z.string().optional(),
      codigoContratoAta: z.string().optional(),
      perfisPermitidos: z.array(z.string()).optional(),
      statusVigencia: z.string().optional(),
    });
    const dados = schema.parse(req.body);
    const relativo = dados.caminhoArquivoArmazenado.replace(/^[/\\]+/, '');
    if (relativo.includes('..') || !relativo.startsWith('documentos/')) {
      return res.status(400).json({ message: 'Caminho de arquivo inválido' });
    }
    const item = await prisma.tabelaDocumentoRestrito.create({
      data: {
        ...dados,
        formatoExtensao: dados.formatoExtensao || 'pdf',
        statusVigencia: dados.statusVigencia || 'vigente',
      },
    });
    return res.status(201).json({ data: item });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return res.status(500).json({ message: e instanceof Error ? e.message : 'Erro interno' });
  }
});

// --- Dashboard stats ---
adminRouter.get('/dashboard', async (_req, res) => {
  const [leads, links, inscritos, artigos, chamados] = await Promise.all([
    prisma.tabelaLeadCaptacao.count(),
    prisma.tabelaLinkDirecionado.count(),
    prisma.tabelaNewsletterInscrito.count({ where: { ativo: true } }),
    prisma.tabelaArtigoHub.count({ where: { publicado: true } }),
    prisma.tabelaChamadoSuporte.count({ where: { statusChamado: 'aberto' } }),
  ]);

  const topLinks = await prisma.tabelaLinkDirecionado.findMany({
    orderBy: { visualizacoesRegistradas: 'desc' },
    take: 5,
    select: { nomeClienteAlvo: true, visualizacoesRegistradas: true, verticalEscolhida: true },
  });

  return res.json({
    data: { leads, links, inscritos, artigos, chamadosAbertos: chamados, topLinks },
  });
});

// --- Chamados (suporte / leitura) ---
adminRouter.get('/chamados', async (_req, res) => {
  try {
    const chamados = await prisma.tabelaChamadoSuporte.findMany({
      orderBy: { dataAbertura: 'desc' },
      take: 100,
      include: {
        usuario: {
          select: {
            nomeCompleto: true,
            emailInstitucional: true,
            orgaoVinculado: true,
          },
        },
      },
    });
    return res.json({ data: chamados });
  } catch (e) {
    return res.status(500).json({ message: e instanceof Error ? e.message : 'Erro interno' });
  }
});

registrarRotasUsuariosAdmin(adminRouter);
