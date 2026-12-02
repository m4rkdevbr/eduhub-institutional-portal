import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { enviarEmail } from '../lib/email.js';
import { escaparHtml } from '../lib/sanitizeHtml.js';
import { responderErroInterno } from '../lib/http.js';
import { revogarTodosDoUsuario } from '../lib/refreshSession.js';
import {
  LABEL_PERFIL_INTERNO,
  PERFIS_CLIENTES,
  PERFIS_INTERNOS,
  type PerfilInterno,
} from '../lib/permissoes.js';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4173';
const CONVITE_VALIDADE_MS = 48 * 60 * 60 * 1000;

const perfisGerenciaveis = [
  'administrador',
  'gerente',
  'marketing',
  'suporte',
  'somenteLeitura',
  'gestorPublico',
  'equipePedagogica',
  'auditoriaControle',
] as const;

const criarUsuarioSchema = z.object({
  nomeCompleto: z.string().min(2).max(180),
  emailInstitucional: z.string().email().transform((e) => e.trim().toLowerCase()),
  orgaoVinculado: z.string().min(1).max(200).default('Acme Educação'),
  cargoFuncao: z.string().min(1).max(120),
  perfilAcesso: z.enum(perfisGerenciaveis),
  codigoContratoAta: z.string().max(80).optional().nullable(),
  enviarConvite: z.boolean().optional().default(true),
});

const atualizarUsuarioSchema = z.object({
  nomeCompleto: z.string().min(2).max(180).optional(),
  orgaoVinculado: z.string().min(1).max(200).optional(),
  cargoFuncao: z.string().min(1).max(120).optional(),
  perfilAcesso: z.enum(perfisGerenciaveis).optional(),
  codigoContratoAta: z.string().max(80).optional().nullable(),
  estaAtivo: z.boolean().optional(),
});

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function emitirLinkDefinicaoSenha(params: {
  idUsuario: string;
  nomeCompleto: string;
  emailInstitucional: string;
  assunto: string;
  textoIntro: string;
}) {
  const tokenBruto = crypto.randomBytes(32).toString('hex');
  await prisma.tabelaUsuario.update({
    where: { idUsuario: params.idUsuario },
    data: {
      resetSenhaTokenHash: hashToken(tokenBruto),
      resetSenhaExpira: new Date(Date.now() + CONVITE_VALIDADE_MS),
    },
  });

  const link = `${FRONTEND_URL.replace(/\/$/, '')}/redefinir-senha?token=${tokenBruto}`;
  await enviarEmail({
    para: params.emailInstitucional,
    assunto: params.assunto,
    html: `<p>Olá, ${escaparHtml(params.nomeCompleto)},</p>
<p>${params.textoIntro}</p>
<p><a href="${escaparHtml(link)}">Definir senha de acesso</a></p>
<p>Este link expira em 48 horas.</p>
<p style="color:#666;font-size:12px;word-break:break-all;">${escaparHtml(link)}</p>`,
  });
}

const selectPublico = {
  idUsuario: true,
  nomeCompleto: true,
  emailInstitucional: true,
  orgaoVinculado: true,
  cargoFuncao: true,
  perfilAcesso: true,
  codigoContratoAta: true,
  estaAtivo: true,
  senhaPendenteDefinicao: true,
  dataCriacao: true,
  ultimoAcessoTimestamp: true,
} as const;

export function registrarRotasUsuariosAdmin(adminRouter: Router) {
  adminRouter.get('/usuarios/perfis', (_req, res) => {
    return res.json({
      data: {
        internos: PERFIS_INTERNOS.map((id) => ({
          value: id,
          label: LABEL_PERFIL_INTERNO[id as PerfilInterno],
        })),
        clientes: PERFIS_CLIENTES.map((id) => ({ value: id, label: id })),
      },
    });
  });

  adminRouter.get('/usuarios', async (req, res) => {
    try {
      const escopo = String(req.query.escopo || 'todos');
      const where =
        escopo === 'internos'
          ? { perfilAcesso: { in: [...PERFIS_INTERNOS, 'equipeInterna'] } }
          : escopo === 'clientes'
            ? { perfilAcesso: { in: [...PERFIS_CLIENTES] } }
            : undefined;

      const usuarios = await prisma.tabelaUsuario.findMany({
        where,
        select: selectPublico,
        orderBy: [{ estaAtivo: 'desc' }, { nomeCompleto: 'asc' }],
      });

      return res.json({ data: usuarios });
    } catch (e) {
      return responderErroInterno(res, e);
    }
  });

  adminRouter.post('/usuarios', async (req, res) => {
    try {
      const body = criarUsuarioSchema.parse(req.body);
      const existente = await prisma.tabelaUsuario.findUnique({
        where: { emailInstitucional: body.emailInstitucional },
      });
      if (existente) {
        return res.status(409).json({ success: false, message: 'E-mail já cadastrado' });
      }

      const senhaHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
      const criado = await prisma.tabelaUsuario.create({
        data: {
          nomeCompleto: body.nomeCompleto.trim(),
          emailInstitucional: body.emailInstitucional,
          orgaoVinculado: body.orgaoVinculado.trim(),
          cargoFuncao: body.cargoFuncao.trim(),
          perfilAcesso: body.perfilAcesso,
          codigoContratoAta: body.codigoContratoAta?.trim() || null,
          senhaHash,
          senhaPendenteDefinicao: true,
          estaAtivo: true,
        },
        select: selectPublico,
      });

      if (body.enviarConvite) {
        await emitirLinkDefinicaoSenha({
          idUsuario: criado.idUsuario,
          nomeCompleto: criado.nomeCompleto,
          emailInstitucional: criado.emailInstitucional,
          assunto: 'Convite de acesso — Portal Acme',
          textoIntro: 'Você foi convidado(a) a acessar o Portal Acme. Defina sua senha para começar.',
        });
      }

      return res.status(201).json({ data: criado, message: 'Usuário criado com sucesso.' });
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
      }
      return responderErroInterno(res, e);
    }
  });

  adminRouter.put('/usuarios/:id', async (req, res) => {
    try {
      const id = String(req.params.id);
      const body = atualizarUsuarioSchema.parse(req.body);
      const alvo = await prisma.tabelaUsuario.findUnique({ where: { idUsuario: id } });
      if (!alvo) {
        return res.status(404).json({ message: 'Registro não encontrado' });
      }

      if (req.user?.idUsuario === id && body.estaAtivo === false) {
        return res.status(400).json({ success: false, message: 'Você não pode desativar a própria conta.' });
      }

      if (
        req.user?.idUsuario === id &&
        body.perfilAcesso &&
        body.perfilAcesso !== 'administrador'
      ) {
        // Impede auto-rebaixamento acidental do último admin
        const outrosAdmins = await prisma.tabelaUsuario.count({
          where: {
            idUsuario: { not: id },
            estaAtivo: true,
            perfilAcesso: { in: ['administrador', 'equipeInterna'] },
          },
        });
        if (outrosAdmins === 0) {
          return res.status(400).json({
            success: false,
            message: 'Mantenha ao menos um administrador ativo no sistema.',
          });
        }
      }

      const atualizado = await prisma.tabelaUsuario.update({
        where: { idUsuario: id },
        data: {
          ...(body.nomeCompleto !== undefined ? { nomeCompleto: body.nomeCompleto.trim() } : {}),
          ...(body.orgaoVinculado !== undefined ? { orgaoVinculado: body.orgaoVinculado.trim() } : {}),
          ...(body.cargoFuncao !== undefined ? { cargoFuncao: body.cargoFuncao.trim() } : {}),
          ...(body.perfilAcesso !== undefined ? { perfilAcesso: body.perfilAcesso } : {}),
          ...(body.codigoContratoAta !== undefined
            ? { codigoContratoAta: body.codigoContratoAta?.trim() || null }
            : {}),
          ...(body.estaAtivo !== undefined ? { estaAtivo: body.estaAtivo } : {}),
        },
        select: selectPublico,
      });

      if (body.estaAtivo === false) {
        await revogarTodosDoUsuario(id);
      }

      return res.json({ data: atualizado });
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
      }
      return responderErroInterno(res, e);
    }
  });

  adminRouter.post('/usuarios/:id/redefinir-senha', async (req, res) => {
    try {
      const id = String(req.params.id);
      const alvo = await prisma.tabelaUsuario.findUnique({
        where: { idUsuario: id },
        select: {
          idUsuario: true,
          nomeCompleto: true,
          emailInstitucional: true,
          estaAtivo: true,
        },
      });
      if (!alvo) {
        return res.status(404).json({ message: 'Registro não encontrado' });
      }
      if (!alvo.estaAtivo) {
        return res.status(400).json({ success: false, message: 'Usuário inativo.' });
      }

      await emitirLinkDefinicaoSenha({
        idUsuario: alvo.idUsuario,
        nomeCompleto: alvo.nomeCompleto,
        emailInstitucional: alvo.emailInstitucional,
        assunto: 'Redefinição de senha (admin) — Portal Acme',
        textoIntro: 'Um administrador solicitou a redefinição da sua senha. Defina uma nova senha pelo link abaixo.',
      });
      await revogarTodosDoUsuario(alvo.idUsuario);

      return res.json({ success: true, message: 'E-mail de redefinição enviado.' });
    } catch (e) {
      return responderErroInterno(res, e);
    }
  });
}
