import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import {
  isPerfilInterno,
  resolverPermissaoRota,
  temPermissao,
  type Permissao,
} from './permissoes.js';

const isProd = process.env.NODE_ENV === 'production';

const JWT_SECRET =
  process.env.JWT_SECRET || (isProd ? '' : 'eduhub-dev-secret-local-only-not-for-production');
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || (isProd ? '' : 'eduhub-refresh-dev-secret-local-only');

if (isProd && (!JWT_SECRET || !JWT_REFRESH_SECRET)) {
  throw new Error('JWT_SECRET e JWT_REFRESH_SECRET são obrigatórios em produção.');
}

const ACCESS_EXPIRES = '15m';
const REFRESH_EXPIRES = '7d';

export interface JwtPayload {
  idUsuario: string;
  emailInstitucional: string;
  perfilAcesso: string;
}

export interface RefreshTokenClaims extends JwtPayload {
  jti: string;
  familiaId: string;
}

function cookieBase() {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? 'strict' : 'lax') as 'strict' | 'lax',
    path: '/',
  };
}

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRES });
}

export function signRefreshToken(
  payload: JwtPayload,
  opts: { jti: string; familiaId: string }
): string {
  return jwt.sign(
    {
      ...payload,
      familiaId: opts.familiaId,
    },
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES, jwtid: opts.jti }
  );
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenClaims {
  return jwt.verify(token, JWT_REFRESH_SECRET) as RefreshTokenClaims;
}

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const opts = cookieBase();
  res.cookie('token', accessToken, { ...opts, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { ...opts, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export function clearAuthCookies(res: Response) {
  const opts = cookieBase();
  res.clearCookie('token', opts);
  res.clearCookie('refreshToken', opts);
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ success: false, message: 'Não autenticado' });
  }
  try {
    req.user = verifyAccessToken(token as string);
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token inválido ou expirado' });
  }
}

export function requirePerfil(...perfis: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !perfis.includes(req.user.perfilAcesso)) {
      return res.status(403).json({ success: false, message: 'Sem permissão' });
    }
    next();
  };
}

/** Qualquer perfil interno da equipe (inclui legado equipeInterna). */
export function requireEquipeInterna() {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !isPerfilInterno(req.user.perfilAcesso)) {
      return res.status(403).json({ success: false, message: 'Sem permissão' });
    }
    next();
  };
}

export function requirePermissao(...permissoes: Permissao[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !temPermissao(req.user.perfilAcesso, ...permissoes)) {
      return res.status(403).json({ success: false, message: 'Sem permissão para este recurso' });
    }
    next();
  };
}

/** Aplica permissão conforme método + path da rota admin. */
export function enforcePermissaoAdminRota() {
  return (req: Request, res: Response, next: NextFunction) => {
    const necessarias = resolverPermissaoRota(req.method, req.path);
    if (!necessarias || necessarias.length === 0) return next();
    if (!req.user || !temPermissao(req.user.perfilAcesso, ...necessarias)) {
      return res.status(403).json({ success: false, message: 'Sem permissão para este recurso' });
    }
    next();
  };
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
