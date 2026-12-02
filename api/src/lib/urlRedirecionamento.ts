/** Base pública do front (sem barra final). */
export function frontendBaseUrl(): string {
  const raw = (process.env.FRONTEND_URL || 'http://localhost:4173').trim().replace(/^["']|["']$/g, '');
  return raw.replace(/\/$/, '');
}

/** URL pública do link (landing /acesso/:token). */
export function montarUrlAcesso(codigoToken: string): string {
  return `${frontendBaseUrl()}/acesso/${codigoToken}`;
}

/**
 * URL embutida no QR: passa pela API, registra métrica e redireciona (302)
 * sem depender de JavaScript no celular.
 */
export function montarUrlQrRedirect(codigoToken: string): string {
  return `${frontendBaseUrl()}/api/v1/acesso/${codigoToken}/ir`;
}

/** Normaliza e valida URL de redirecionamento (apenas http/https). */
export function normalizarUrlRedirecionamento(raw?: string | null): string | undefined {
  const texto = (raw ?? '').trim();
  if (!texto) return undefined;

  const comProtocolo = /^https?:\/\//i.test(texto) ? texto : `https://${texto}`;

  let url: URL;
  try {
    url = new URL(comProtocolo);
  } catch {
    throw new Error('URL de redirecionamento inválida');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('URL de redirecionamento deve usar http ou https');
  }

  return url.toString();
}
