import DOMPurify from 'dompurify';

const TAGS_PERMITIDAS = [
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li',
  'h2', 'h3', 'h4', 'blockquote', 'a', 'span',
];

const ATTR_PERMITIDOS = ['href', 'target', 'rel', 'class'];

export function sanitizarHtmlConteudo(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: TAGS_PERMITIDAS,
    ALLOWED_ATTR: ATTR_PERMITIDOS,
    ADD_ATTR: ['target', 'rel'],
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|\/|#)/i,
  });
}

export function conteudoEhHtml(conteudo: string[]): boolean {
  if (conteudo.length !== 1) return false;
  const texto = conteudo[0]?.trim() ?? '';
  return texto.startsWith('<') && texto.includes('>');
}

export function conteudoParaHtml(conteudo: string[]): string {
  if (!conteudo.length) return '<p></p>';
  if (conteudoEhHtml(conteudo)) return conteudo[0];
  return conteudo
    .filter((p) => p.trim())
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');
}

export function htmlParaConteudo(html: string): string[] {
  const limpo = sanitizarHtmlConteudo(html.trim() || '<p></p>');
  return [limpo];
}

function escapeHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderizarConteudoArtigo(conteudo: string[]): { tipo: 'html' | 'paragrafos'; html?: string; paragrafos?: string[] } {
  if (conteudoEhHtml(conteudo)) {
    return { tipo: 'html', html: sanitizarHtmlConteudo(conteudo[0]) };
  }
  return { tipo: 'paragrafos', paragrafos: conteudo.filter((p) => p.trim()) };
}
