import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import {
  setAuthCookies,
  clearAuthCookies,
  authMiddleware,
} from '../lib/jwt.js';
import { responderErroInterno } from '../lib/http.js';
import { SUPERADMIN_EMAIL } from '../lib/env.js';
import { enviarEmail } from '../lib/email.js';
import { escaparHtml } from '../lib/sanitizeHtml.js';
import {
  criarParTokens,
  persistirRefreshToken,
  rotacionarRefreshToken,
  revogarPorTokenBruto,
  revogarTodosDoUsuario,
} from '../lib/refreshSession.js';

export const authRouter = Router();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4173';
const RESET_VALIDADE_MS = 60 * 60 * 1000;

const loginSchema = z.object({
  emailInstitucional: z.string().email().transform((e) => e.trim().toLowerCase()),
  senha: z.string().min(8).max(128),
});

const definirSenhaSchema = z.object({
  emailInstitucional: z.string().email().transform((e) => e.trim().toLowerCase()),
  novaSenha: z.string().min(10).max(128),
  tokenSetup: z.string().min(8),
});

const esqueciSenhaSchema = z.object({
  emailInstitucional: z.string().email().transform((e) => e.trim().toLowerCase()),
});

const redefinirSenhaSchema = z.object({
  token: z.string().min(32).max(200),
  novaSenha: z.string().min(10).max(128),
});

function hashTokenReset(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const mensagemEsqueciPadrao =
  'Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.';

function metaRequisicao(req: {
  get: (h: string) => string | undefined;
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
}) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined) ||
    req.ip ||
    undefined;
  return {
    userAgent: req.get('user-agent') || undefined,
    ipOrigem: ip,
  };
}

authRouter.post('/login', async (req, res) => {
  try {
    const { emailInstitucional, senha } = loginSchema.parse(req.body);
    const usuario = await prisma.tabelaUsuario.findUnique({
      where: { emailInstitucional },
      select: {
        idUsuario: true,
        emailInstitucional: true,
        nomeCompleto: true,
        orgaoVinculado: true,
        cargoFuncao: true,
        perfilAcesso: true,
        codigoContratoAta: true,
        senhaHash: true,
        senhaPendenteDefinicao: true,
        estaAtivo: true,
      },
    });

    if (!usuario || !usuario.estaAtivo) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas' });
    }

    if (usuario.senhaPendenteDefinicao) {
      return res.status(403).json({
        success: false,
        code: 'SENHA_PENDENTE',
        message: 'Senha ainda não definida. Use /configurar-acesso com o token de setup.',
      });
    }

    const senhaOk = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaOk) {
      return res.status(401).json({ success: false, message: 'Credenciais inválidas' });
    }

    void prisma.tabelaUsuario.update({
      where: { idUsuario: usuario.idUsuario },
      data: { ultimoAcessoTimestamp: new Date() },
    });

    const payload = {
      idUsuario: usuario.idUsuario,
      emailInstitucional: usuario.emailInstitucional,
      perfilAcesso: usuario.perfilAcesso,
    };

    const { accessToken, refreshToken, jti, familiaId } = criarParTokens(payload);
    await persistirRefreshToken({
      jti,
      familiaId,
      refreshToken,
      idUsuario: usuario.idUsuario,
      ...metaRequisicao(req),
    });

    setAuthCookies(res, accessToken, refreshToken);

    return res.json({
      status: 'success',
      message: 'Login realizado com sucesso.',
      data: {
        idUsuario: usuario.idUsuario,
        nomeCompleto: usuario.nomeCompleto,
        emailInstitucional: usuario.emailInstitucional,
        orgaoVinculado: usuario.orgaoVinculado,
        cargoFuncao: usuario.cargoFuncao,
        perfilAcesso: usuario.perfilAcesso,
        codigoContratoAta: usuario.codigoContratoAta,
        ultimoAcessoTimestamp: new Date().toISOString(),
      },
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

authRouter.post('/definir-senha-inicial', async (req, res) => {
  try {
    const { emailInstitucional, novaSenha, tokenSetup } = definirSenhaSchema.parse(req.body);

    const setupToken = process.env.SETUP_TOKEN?.trim();
    if (!setupToken) {
      return res.status(503).json({
        success: false,
        message: 'Configuração de senha inicial não habilitada neste ambiente.',
      });
    }

    if (tokenSetup.length !== setupToken.length) {
      return res.status(403).json({ success: false, message: 'Token de setup inválido.' });
    }

    const tokenValido = crypto.timingSafeEqual(Buffer.from(tokenSetup), Buffer.from(setupToken));
    if (!tokenValido) {
      return res.status(403).json({ success: false, message: 'Token de setup inválido.' });
    }

    const usuario = await prisma.tabelaUsuario.findUnique({
      where: { emailInstitucional },
    });

    if (!usuario || !usuario.estaAtivo) {
      return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
    }

    if (!SUPERADMIN_EMAIL || emailInstitucional !== SUPERADMIN_EMAIL) {
      return res.status(403).json({ success: false, message: 'Token de setup inválido.' });
    }

    if (!usuario.senhaPendenteDefinicao) {
      return res.status(409).json({ success: false, message: 'Este usuário já possui senha definida.' });
    }

    const senhaHash = await bcrypt.hash(novaSenha, 12);
    await prisma.$transaction([
      prisma.tabelaUsuario.update({
        where: { idUsuario: usuario.idUsuario },
        data: { senhaHash, senhaPendenteDefinicao: false },
      }),
    ]);
    await revogarTodosDoUsuario(usuario.idUsuario);

    return res.json({ success: true, message: 'Senha definida com sucesso.' });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

authRouter.post('/esqueci-senha', async (req, res) => {
  try {
    const { emailInstitucional } = esqueciSenhaSchema.parse(req.body);
    const usuario = await prisma.tabelaUsuario.findUnique({
      where: { emailInstitucional },
      select: {
        idUsuario: true,
        nomeCompleto: true,
        emailInstitucional: true,
        estaAtivo: true,
        senhaPendenteDefinicao: true,
      },
    });

    if (usuario?.estaAtivo && !usuario.senhaPendenteDefinicao) {
      const tokenBruto = crypto.randomBytes(32).toString('hex');
      const resetSenhaTokenHash = hashTokenReset(tokenBruto);
      const resetSenhaExpira = new Date(Date.now() + RESET_VALIDADE_MS);

      await prisma.tabelaUsuario.update({
        where: { idUsuario: usuario.idUsuario },
        data: { resetSenhaTokenHash, resetSenhaExpira },
      });

      const link = `${FRONTEND_URL.replace(/\/$/, '')}/redefinir-senha?token=${tokenBruto}`;
      await enviarEmail({
        para: usuario.emailInstitucional,
        assunto: 'Redefinição de senha — Portal Acme',
        html: `<p>Olá, ${escaparHtml(usuario.nomeCompleto)},</p>
<p>Recebemos um pedido para redefinir a senha do Portal Acme.</p>
<p><a href="${escaparHtml(link)}">Clique aqui para criar uma nova senha</a></p>
<p>Este link expira em 1 hora. Se você não solicitou, ignore este e-mail.</p>
<p style="color:#666;font-size:12px;word-break:break-all;">${escaparHtml(link)}</p>`,
      });
    }

    return res.json({ success: true, message: mensagemEsqueciPadrao });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

authRouter.post('/redefinir-senha', async (req, res) => {
  try {
    const { token, novaSenha } = redefinirSenhaSchema.parse(req.body);
    const tokenHash = hashTokenReset(token.trim());
    const agora = new Date();

    const usuario = await prisma.tabelaUsuario.findFirst({
      where: {
        resetSenhaTokenHash: tokenHash,
        resetSenhaExpira: { gt: agora },
        estaAtivo: true,
      },
    });

    if (!usuario) {
      return res.status(400).json({
        success: false,
        message: 'Link inválido ou expirado. Solicite um novo em “Esqueci minha senha”.',
      });
    }

    const senhaHash = await bcrypt.hash(novaSenha, 12);
    await prisma.tabelaUsuario.update({
      where: { idUsuario: usuario.idUsuario },
      data: {
        senhaHash,
        senhaPendenteDefinicao: false,
        resetSenhaTokenHash: null,
        resetSenhaExpira: null,
      },
    });
    await revogarTodosDoUsuario(usuario.idUsuario);

    return res.json({
      success: true,
      message: 'Senha redefinida com sucesso. Faça login com a nova senha.',
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(422).json({ success: false, message: 'Erro de validação', errors: e.flatten() });
    }
    return responderErroInterno(res, e);
  }
});

authRouter.post('/logout', async (req, res) => {
  const refresh = req.cookies?.refreshToken as string | undefined;
  await revogarPorTokenBruto(refresh);
  clearAuthCookies(res);
  return res.json({ status: 'success', message: 'Logout realizado.' });
});

authRouter.post('/refresh', async (req, res) => {
  const refresh = req.cookies?.refreshToken as string | undefined;
  if (!refresh) {
    return res.status(401).json({ success: false, message: 'Refresh token ausente' });
  }

  try {
    const rotacao = await rotacionarRefreshToken(refresh, metaRequisicao(req));
    if (!rotacao) {
      clearAuthCookies(res);
      return res.status(401).json({ success: false, message: 'Sessão expirada' });
    }

    setAuthCookies(res, rotacao.accessToken, rotacao.refreshToken);
    return res.json({ status: 'success' });
  } catch (e) {
    clearAuthCookies(res);
    return responderErroInterno(res, e);
  }
});

authRouter.get('/me', authMiddleware, async (req, res) => {
  const usuario = await prisma.tabelaUsuario.findUnique({
    where: { idUsuario: req.user!.idUsuario },
    select: {
      idUsuario: true,
      nomeCompleto: true,
      emailInstitucional: true,
      orgaoVinculado: true,
      cargoFuncao: true,
      perfilAcesso: true,
      codigoContratoAta: true,
      ultimoAcessoTimestamp: true,
      estaAtivo: true,
    },
  });

  if (!usuario || !usuario.estaAtivo) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }

  return res.json({
    data: {
      idUsuario: usuario.idUsuario,
      nomeCompleto: usuario.nomeCompleto,
      emailInstitucional: usuario.emailInstitucional,
      orgaoVinculado: usuario.orgaoVinculado,
      cargoFuncao: usuario.cargoFuncao,
      perfilAcesso: usuario.perfilAcesso,
      codigoContratoAta: usuario.codigoContratoAta,
      ultimoAcessoTimestamp: usuario.ultimoAcessoTimestamp?.toISOString(),
    },
  });
});
