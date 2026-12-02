import { Router } from 'express';

import fs from 'fs';

import path from 'path';

import { z } from 'zod';

import { prisma } from '../lib/prisma.js';

import { authMiddleware } from '../lib/jwt.js';

import { notificarInstitucional } from '../lib/email.js';

import { usuarioPodeAcessarDocumento } from '../lib/documentAccess.js';
import { htmlSeguroParaEmail } from '../lib/sanitizeHtml.js';
import { nomeArquivoSeguro, responderErroInterno } from '../lib/http.js';
import { isPerfilInterno } from '../lib/permissoes.js';



export const restritoRouter = Router();

restritoRouter.use(authMiddleware);



/** Portal restrito é exclusivo para clientes — equipe Acme usa /cms e /admin. */

restritoRouter.use(async (req, res, next) => {

  const usuario = await prisma.tabelaUsuario.findUnique({

    where: { idUsuario: req.user!.idUsuario },

    select: { perfilAcesso: true, estaAtivo: true },

  });

  if (!usuario?.estaAtivo) {

    return res.status(401).json({ success: false, message: 'Sessão inválida' });

  }

  if (isPerfilInterno(usuario.perfilAcesso)) {

    return res.status(403).json({

      success: false,

      message: 'Equipe Acme deve usar /cms ou /admin.',

    });

  }

  next();

});



restritoRouter.get('/documentos', async (req, res) => {

  const usuario = await prisma.tabelaUsuario.findUnique({

    where: { idUsuario: req.user!.idUsuario },

  });

  if (!usuario) return res.status(404).json({ message: 'Usuário não encontrado' });



  const docs = await prisma.tabelaDocumentoRestrito.findMany({

    where: {

      OR: [{ codigoContratoAta: usuario.codigoContratoAta }, { codigoContratoAta: null }],

    },

    orderBy: { dataUpload: 'desc' },

  });



  const filtrados = docs.filter((doc) => usuarioPodeAcessarDocumento(usuario, doc));



  return res.json({ data: filtrados });

});



restritoRouter.get('/documentos/:id/download', async (req, res) => {

  const usuario = await prisma.tabelaUsuario.findUnique({

    where: { idUsuario: req.user!.idUsuario },

  });

  if (!usuario) return res.status(404).json({ message: 'Usuário não encontrado' });



  const doc = await prisma.tabelaDocumentoRestrito.findUnique({

    where: { idDocumento: req.params.id },

  });

  if (!doc) return res.status(404).json({ message: 'Documento não encontrado' });



  if (!usuarioPodeAcessarDocumento(usuario, doc)) {

    return res.status(403).json({ message: 'Sem permissão para este documento' });

  }



  const storagePath = path.resolve(process.env.STORAGE_PATH || path.join(process.cwd(), 'storage'));

  const relativo = doc.caminhoArquivoArmazenado.replace(/^[/\\]+/, '');

  const filePath = path.resolve(storagePath, relativo);



  if (!filePath.startsWith(storagePath + path.sep) && filePath !== storagePath) {

    return res.status(403).json({ message: 'Caminho de arquivo inválido' });

  }



  if (!fs.existsSync(filePath)) {

    return res.status(404).json({ message: 'Arquivo não disponível no servidor' });

  }



  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivoSeguro(doc.codigoDocumento)}.pdf"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return fs.createReadStream(filePath).pipe(res);

});



restritoRouter.get('/notificacoes', async (req, res) => {

  const data = await prisma.tabelaNotificacaoPainel.findMany({

    where: { idUsuarioDestino: req.user!.idUsuario },

    orderBy: { horarioRegistro: 'desc' },

  });

  return res.json({ data });

});



restritoRouter.patch('/notificacoes/:id/lida', async (req, res) => {

  await prisma.tabelaNotificacaoPainel.updateMany({

    where: { idNotificacao: req.params.id, idUsuarioDestino: req.user!.idUsuario },

    data: { foiLida: true },

  });

  return res.json({ success: true });

});



restritoRouter.post('/chamados', async (req, res) => {

  try {

    const schema = z.object({

      titulo: z.string().min(3).max(200),

      descricao: z.string().min(10).max(5000),

      prioridade: z.enum(['baixa', 'media', 'alta']).default('media'),

    });

    const dados = schema.parse(req.body);

    const protocolo = `CH-${Date.now().toString(36).toUpperCase()}`;



    const chamado = await prisma.tabelaChamadoSuporte.create({

      data: {

        idUsuario: req.user!.idUsuario,

        titulo: dados.titulo,

        descricao: dados.descricao,

        prioridade: dados.prioridade,

        protocoloAtendimento: protocolo,

      },

    });



    const usuario = await prisma.tabelaUsuario.findUnique({ where: { idUsuario: req.user!.idUsuario } });



    await notificarInstitucional(

      `[Chamado ${protocolo}] ${dados.titulo}`,

      `<p>${htmlSeguroParaEmail(usuario?.nomeCompleto || '')} — ${htmlSeguroParaEmail(dados.descricao)}</p>`

    );



    return res.status(201).json({ success: true, data: chamado });

  } catch (e) {

    if (e instanceof z.ZodError) {

      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });

    }

    return responderErroInterno(res, e);

  }

});



restritoRouter.get('/chamados', async (req, res) => {

  const data = await prisma.tabelaChamadoSuporte.findMany({

    where: { idUsuario: req.user!.idUsuario },

    orderBy: { dataAbertura: 'desc' },

  });

  return res.json({ data });

});



const contatoRestritoSchema = z.object({

  assunto: z.string().min(3).max(200),

  mensagem: z.string().min(10).max(5000),

});



restritoRouter.post('/contato', async (req, res) => {

  try {

    const dados = contatoRestritoSchema.parse(req.body);

    const usuario = await prisma.tabelaUsuario.findUnique({ where: { idUsuario: req.user!.idUsuario } });

    if (!usuario) return res.status(404).json({ message: 'Usuário não encontrado' });



    const contato = await prisma.tabelaContatoInstitucional.create({

      data: {

        idUsuario: usuario.idUsuario,

        nomeRemetente: usuario.nomeCompleto,

        emailRemetente: usuario.emailInstitucional,

        assunto: dados.assunto,

        mensagem: dados.mensagem,

      },

    });



    await notificarInstitucional(

      `[Área Restrita] ${dados.assunto}`,

      `<p><strong>${htmlSeguroParaEmail(usuario.nomeCompleto)}</strong> (${htmlSeguroParaEmail(usuario.orgaoVinculado)})</p><p>${htmlSeguroParaEmail(dados.mensagem)}</p>`

    );



    return res.status(201).json({ success: true, data: contato });

  } catch (e) {

    if (e instanceof z.ZodError) {

      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });

    }

    return responderErroInterno(res, e);

  }

});


restritoRouter.get('/resumo', async (req, res) => {
  try {
    const usuario = await prisma.tabelaUsuario.findUnique({
      where: { idUsuario: req.user!.idUsuario },
    });
    if (!usuario) return res.status(404).json({ message: 'Usuário não encontrado' });

    const docs = await prisma.tabelaDocumentoRestrito.findMany({
      where: {
        OR: [{ codigoContratoAta: usuario.codigoContratoAta }, { codigoContratoAta: null }],
      },
    });
    const documentosVisiveis = docs.filter((doc) => usuarioPodeAcessarDocumento(usuario, doc));
    const porCategoria = documentosVisiveis.reduce<Record<string, number>>((acc, doc) => {
      acc[doc.categoriaDocumento] = (acc[doc.categoriaDocumento] || 0) + 1;
      return acc;
    }, {});

    const [notificacoesNaoLidas, chamadosAbertos, totalChamados] = await Promise.all([
      prisma.tabelaNotificacaoPainel.count({
        where: { idUsuarioDestino: usuario.idUsuario, foiLida: false },
      }),
      prisma.tabelaChamadoSuporte.count({
        where: { idUsuario: usuario.idUsuario, statusChamado: 'aberto' },
      }),
      prisma.tabelaChamadoSuporte.count({ where: { idUsuario: usuario.idUsuario } }),
    ]);

    return res.json({
      data: {
        orgaoVinculado: usuario.orgaoVinculado,
        codigoContratoAta: usuario.codigoContratoAta,
        perfilAcesso: usuario.perfilAcesso,
        totalDocumentos: documentosVisiveis.length,
        documentosPorCategoria: porCategoria,
        notificacoesNaoLidas,
        chamadosAbertos,
        totalChamados,
        documentosRecentes: documentosVisiveis.slice(0, 5).map((d) => ({
          idDocumento: d.idDocumento,
          codigoDocumento: d.codigoDocumento,
          titulo: d.titulo,
          categoriaDocumento: d.categoriaDocumento,
          statusVigencia: d.statusVigencia,
        })),
      },
    });
  } catch (e) {
    return responderErroInterno(res, e);
  }
});

restritoRouter.post('/dossie/solicitar', async (req, res) => {
  try {
    const schema = z.object({
      caseInteresse: z.string().optional(),
      mensagem: z.string().max(2000).optional(),
    });
    const dados = schema.parse(req.body);
    const usuario = await prisma.tabelaUsuario.findUnique({ where: { idUsuario: req.user!.idUsuario } });
    if (!usuario) return res.status(404).json({ message: 'Usuário não encontrado' });

    const { processarJobPdf } = await import('../services/pdfJob.js');
    await processarJobPdf({
      tipo: 'dossie',
      dados: {
        nomeCliente: usuario.orgaoVinculado || usuario.nomeCompleto,
        emailContato: usuario.emailInstitucional,
        caseInteresse: dados.caseInteresse || usuario.codigoContratoAta || 'Área restrita',
      },
    });

    await notificarInstitucional(
      '[Dossiê restrito] ' + (usuario.orgaoVinculado || usuario.nomeCompleto),
      '<p>' + htmlSeguroParaEmail(usuario.nomeCompleto) + ' solicitou dossiê. ' + htmlSeguroParaEmail(dados.mensagem || '') + '</p>'
    );

    return res.status(201).json({ success: true, message: 'Dossiê gerado e enviado por e-mail' });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});
