import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { validarAmbiente } from './lib/env.js';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { restritoRouter } from './routes/restrito.js';
import { adminRouter } from './routes/admin.js';

validarAmbiente();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4173';
const FRONTEND_URLS = (process.env.FRONTEND_URLS || FRONTEND_URL)
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);
const isProd = process.env.NODE_ENV === 'production';

// Nginx (ou outro reverse proxy) envia X-Forwarded-For — necessário para rate-limit e req.ip
app.set('trust proxy', 1);

const storagePath = process.env.STORAGE_PATH || path.join(process.cwd(), 'storage');
fs.mkdirSync(path.join(storagePath, 'documentos'), { recursive: true });
fs.mkdirSync(path.join(storagePath, 'pdfs'), { recursive: true });

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, !isProd);
      }
      const permitido =
        FRONTEND_URLS.includes(origin) ||
        (!isProd && /^http:\/\/localhost:\d+$/.test(origin));
      callback(null, permitido);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.disable('x-powered-by');

const limiteAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Muitas tentativas. Tente novamente em alguns minutos.' },
  validate: { xForwardedForHeader: false },
});

const limitePublico = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Limite de requisições excedido.' },
  validate: { xForwardedForHeader: false },
});

const limiteAcesso = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Muitas consultas a links de acesso.' },
  validate: { xForwardedForHeader: false },
});

app.use('/api/v1/auth/login', limiteAuth);
app.use('/api/v1/auth/definir-senha-inicial', limiteAuth);
app.use('/api/v1/auth/esqueci-senha', limiteAuth);
app.use('/api/v1/auth/redefinir-senha', limiteAuth);
app.use('/api/v1/contato', limitePublico);
app.use('/api/v1/leads', limitePublico);
app.use('/api/v1/newsletter/inscrever', limitePublico);
app.use('/api/v1/acesso', limiteAcesso);

app.use('/api/v1/auth', authRouter);
app.use('/api/v1', publicRouter);
app.use('/api/v1/restrito', restritoRouter);
app.use('/api/v1/admin', adminRouter);

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[api]', err instanceof Error ? err.message : err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Acme API rodando em http://localhost:${PORT}`);
  console.log(`Frontend esperado: ${FRONTEND_URL}`);
});
