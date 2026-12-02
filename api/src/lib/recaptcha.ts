const RECAPTCHA_VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';

export async function verificarRecaptcha(token: string | undefined, remoteIp?: string): Promise<void> {
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim();
  if (!secret) {
    // Sem chave: formulários públicos continuam funcionando; configure RECAPTCHA_* em produção.
    if (process.env.NODE_ENV === 'production') {
      console.warn('[reCAPTCHA] RECAPTCHA_SECRET_KEY ausente — verificação desativada');
    }
    return;
  }

  if (!token?.trim()) {
    throw new Error('Token reCAPTCHA obrigatório');
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (remoteIp) body.set('remoteip', remoteIp);

  const res = await fetch(RECAPTCHA_VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  const json = (await res.json()) as { success?: boolean; score?: number; 'error-codes'?: string[] };

  if (!json.success) {
    throw new Error('Falha na verificação reCAPTCHA');
  }

  const scoreMinimo = Number(process.env.RECAPTCHA_SCORE_MIN ?? 0.5);
  if (typeof json.score === 'number' && json.score < scoreMinimo) {
    throw new Error('Score reCAPTCHA abaixo do limite');
  }
}
