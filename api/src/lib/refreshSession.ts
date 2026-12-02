import crypto from 'crypto';
import { prisma } from './prisma.js';
import {
  type JwtPayload,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  type RefreshTokenClaims,
} from './jwt.js';

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function criarParTokens(payload: JwtPayload, familiaId?: string) {
  const jti = crypto.randomUUID();
  const familia = familiaId || crypto.randomUUID();
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload, { jti, familiaId: familia });
  return { accessToken, refreshToken, jti, familiaId: familia };
}

export async function persistirRefreshToken(opts: {
  jti: string;
  familiaId: string;
  refreshToken: string;
  idUsuario: string;
  userAgent?: string;
  ipOrigem?: string;
}) {
  await prisma.tabelaRefreshToken.create({
    data: {
      jti: opts.jti,
      familiaId: opts.familiaId,
      tokenHash: hashToken(opts.refreshToken),
      idUsuario: opts.idUsuario,
      dataExpiracao: new Date(Date.now() + REFRESH_TTL_MS),
      userAgent: opts.userAgent?.slice(0, 255),
      ipOrigem: opts.ipOrigem?.slice(0, 64),
    },
  });
}

export async function revogarFamilia(familiaId: string) {
  await prisma.tabelaRefreshToken.updateMany({
    where: { familiaId, dataRevogacao: null },
    data: { dataRevogacao: new Date() },
  });
}

export async function revogarTodosDoUsuario(idUsuario: string) {
  await prisma.tabelaRefreshToken.updateMany({
    where: { idUsuario, dataRevogacao: null },
    data: { dataRevogacao: new Date() },
  });
}

export async function revogarPorTokenBruto(refreshToken: string | undefined) {
  if (!refreshToken) return;
  try {
    const claims = verifyRefreshToken(refreshToken) as RefreshTokenClaims;
    if (claims.jti) {
      await prisma.tabelaRefreshToken.updateMany({
        where: { jti: claims.jti, dataRevogacao: null },
        data: { dataRevogacao: new Date() },
      });
    }
  } catch {
    const hash = hashToken(refreshToken);
    await prisma.tabelaRefreshToken.updateMany({
      where: { tokenHash: hash, dataRevogacao: null },
      data: { dataRevogacao: new Date() },
    });
  }
}

/**
 * Rotaciona o refresh token.
 * Se um token já revogado for reutilizado → revoga a família inteira (detecção de roubo).
 */
export async function rotacionarRefreshToken(
  refreshToken: string,
  meta?: { userAgent?: string; ipOrigem?: string }
): Promise<{ accessToken: string; refreshToken: string; payload: JwtPayload } | null> {
  let claims: RefreshTokenClaims;
  try {
    claims = verifyRefreshToken(refreshToken) as RefreshTokenClaims;
  } catch {
    return null;
  }

  if (!claims.jti || !claims.familiaId) {
    return null;
  }

  const registro = await prisma.tabelaRefreshToken.findUnique({
    where: { jti: claims.jti },
  });

  if (!registro) {
    return null;
  }

  const hashRecebido = hashToken(refreshToken);
  if (registro.tokenHash !== hashRecebido) {
    await revogarFamilia(registro.familiaId);
    return null;
  }

  if (registro.dataRevogacao) {
    // Reuso de token rotacionado → possível roubo
    await revogarFamilia(registro.familiaId);
    return null;
  }

  if (registro.dataExpiracao.getTime() < Date.now()) {
    await prisma.tabelaRefreshToken.update({
      where: { jti: claims.jti },
      data: { dataRevogacao: new Date() },
    });
    return null;
  }

  const usuario = await prisma.tabelaUsuario.findUnique({
    where: { idUsuario: registro.idUsuario },
    select: {
      idUsuario: true,
      emailInstitucional: true,
      perfilAcesso: true,
      estaAtivo: true,
      senhaPendenteDefinicao: true,
    },
  });

  if (!usuario?.estaAtivo || usuario.senhaPendenteDefinicao) {
    await revogarFamilia(registro.familiaId);
    return null;
  }

  const payload: JwtPayload = {
    idUsuario: usuario.idUsuario,
    emailInstitucional: usuario.emailInstitucional,
    perfilAcesso: usuario.perfilAcesso,
  };

  const novo = criarParTokens(payload, registro.familiaId);

  await prisma.$transaction([
    prisma.tabelaRefreshToken.update({
      where: { jti: claims.jti },
      data: {
        dataRevogacao: new Date(),
        substituidoPorJti: novo.jti,
      },
    }),
    prisma.tabelaRefreshToken.create({
      data: {
        jti: novo.jti,
        familiaId: registro.familiaId,
        tokenHash: hashToken(novo.refreshToken),
        idUsuario: usuario.idUsuario,
        dataExpiracao: new Date(Date.now() + REFRESH_TTL_MS),
        userAgent: meta?.userAgent?.slice(0, 255),
        ipOrigem: meta?.ipOrigem?.slice(0, 64),
      },
    }),
  ]);

  return {
    accessToken: novo.accessToken,
    refreshToken: novo.refreshToken,
    payload,
  };
}

/** Limpa tokens expirados/revogados antigos (opcional, chamado no worker ou periodicamente). */
export async function limparRefreshTokensAntigos(dias = 30) {
  const limite = new Date(Date.now() - dias * 24 * 60 * 60 * 1000);
  await prisma.tabelaRefreshToken.deleteMany({
    where: {
      OR: [
        { dataExpiracao: { lt: new Date() } },
        { dataRevogacao: { lt: limite } },
      ],
    },
  });
}
