import type { Response } from 'express';

export function responderErroInterno(res: Response, e: unknown) {
  if (process.env.NODE_ENV !== 'production') {
    console.error(e);
  } else {
    console.error('[api]', e instanceof Error ? e.message : 'Erro interno');
  }
  return res.status(500).json({ error: 'Erro interno do servidor' });
}

export function paginarQuery(
  query: { page?: unknown; perPage?: unknown; per_page?: unknown },
  max = 50
) {
  const pageRaw = Number.parseInt(String(query.page ?? '1'), 10);
  const perRaw = Number.parseInt(String(query.perPage ?? query.per_page ?? '15'), 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const perPage = Number.isFinite(perRaw) ? Math.min(max, Math.max(1, perRaw)) : 15;
  return { page, perPage, skip: (page - 1) * perPage };
}

export function nomeArquivoSeguro(nome: string, fallback = 'documento'): string {
  const limpo = String(nome || fallback)
    .replace(/[\r\n"]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 80);
  return limpo || fallback;
}
