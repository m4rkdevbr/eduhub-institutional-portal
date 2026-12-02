/** Valida variáveis críticas antes de subir o servidor. */

const JWT_PLACEHOLDERS = new Set([
  'eduhub-jwt-dev-secret-change-in-production',
  'eduhub-refresh-dev-secret-change-in-production',
  'eduhub-dev-secret-local-only-not-for-production',
  'eduhub-refresh-dev-secret-local-only',
  'change-me',
  'secret',
]);

const SETUP_PLACEHOLDERS = new Set([
  'gere-um-token-longo-e-aleatorio-aqui',
  'change-me',
  'setup-token',
  'token',
]);

export function validarAmbiente(): void {
  if (process.env.NODE_ENV !== 'production') return;

  const obrigatorias = [
    'DATABASE_URL',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
    'SETUP_TOKEN',
    'SUPERADMIN_EMAIL',
    'FRONTEND_URL',
  ] as const;
  const faltando = obrigatorias.filter((k) => !process.env[k]?.trim());

  if (faltando.length > 0) {
    console.error(`[Segurança] Variáveis obrigatórias ausentes em produção: ${faltando.join(', ')}`);
    process.exit(1);
  }

  const smtpOpcionais = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'] as const;
  const smtpFaltando = smtpOpcionais.filter((k) => !process.env[k]?.trim());
  if (smtpFaltando.length > 0) {
    console.warn(
      `[Segurança] SMTP incompleto (${smtpFaltando.join(', ')}) — e-mails (contato/leads/newsletter) ficarão desativados até configurar.`
    );
  }

  const databaseUrl = process.env.DATABASE_URL!.trim();
  if (!databaseUrl.startsWith('postgresql://') && !databaseUrl.startsWith('postgres://')) {
    console.error('[Segurança] DATABASE_URL deve apontar para PostgreSQL em produção.');
    process.exit(1);
  }

  const frontendUrl = process.env.FRONTEND_URL!.trim().replace(/^["']|["']$/g, '');
  if (!/^https:\/\//i.test(frontendUrl) || /localhost|127\.0\.0\.1|PLACEHOLDER/i.test(frontendUrl)) {
    console.error(
      '[Segurança] FRONTEND_URL deve ser HTTPS público real em produção (sem localhost/PLACEHOLDER).'
    );
    process.exit(1);
  }

  const jwt = process.env.JWT_SECRET!.trim();
  const refresh = process.env.JWT_REFRESH_SECRET!.trim();

  if (jwt.length < 32 || JWT_PLACEHOLDERS.has(jwt)) {
    console.error('[Segurança] JWT_SECRET fraco ou placeholder — gere um segredo aleatório (≥32 chars).');
    process.exit(1);
  }
  if (refresh.length < 32 || JWT_PLACEHOLDERS.has(refresh)) {
    console.error('[Segurança] JWT_REFRESH_SECRET fraco ou placeholder — gere um segredo aleatório (≥32 chars).');
    process.exit(1);
  }

  const setup = process.env.SETUP_TOKEN!.trim();
  if (setup.length < 16 || SETUP_PLACEHOLDERS.has(setup)) {
    console.error('[Segurança] SETUP_TOKEN fraco ou placeholder — gere um token aleatório (≥16 chars).');
    process.exit(1);
  }
}

export const SUPERADMIN_EMAIL = (
  process.env.SUPERADMIN_EMAIL ||
  (process.env.NODE_ENV === 'production' ? '' : 'superadmin@acme-educacao.example')
)
  .trim()
  .toLowerCase();
