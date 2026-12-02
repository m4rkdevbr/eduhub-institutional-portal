/** Sanitização server-side de HTML editorial (espelha regras do front). */
const TAGS_PERMITIDAS = new Set([
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li',
  'h2', 'h3', 'h4', 'blockquote', 'a', 'span',
]);

const ATTR_PERMITIDOS = new Set(['href', 'class']);

export function escaparHtml(texto: string): string {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodificarEntidades(valor: string): string {
  return valor
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#(\d+);?/g, (_, dec: string) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n');
}

function hrefPermitido(valor: string): boolean {
  const normalizado = decodificarEntidades(valor)
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .replace(/\s+/g, '');

  if (/^(javascript|vbscript|data|file|blob|about):/i.test(normalizado)) {
    return false;
  }

  return /^(https?:\/\/|mailto:|#|\/)[^\s]*$/i.test(normalizado);
}

function preLimpar(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[\s\S]*?>/gi, '');
}

/** Remove tags/atributos não permitidos de forma conservadora. */
export function sanitizarHtmlConteudo(html: string): string {
  if (!html?.trim()) return '<p></p>';

  const bruto = preLimpar(html);

  return bruto.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (match, tag: string, attrs: string) => {
    const tagLower = tag.toLowerCase();
    if (!TAGS_PERMITIDAS.has(tagLower)) return '';

    if (match.startsWith('</')) return `</${tagLower}>`;

    const attrsLimpos: string[] = [];
    const attrRegex = /([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
    let m: RegExpExecArray | null;
    while ((m = attrRegex.exec(attrs)) !== null) {
      const nome = m[1].toLowerCase();
      const valor = m[3] ?? m[4] ?? '';
      if (nome.startsWith('on')) continue;
      if (!ATTR_PERMITIDOS.has(nome)) continue;
      if (nome === 'href' && !hrefPermitido(valor)) continue;
      if (nome === 'class' && /[^a-zA-Z0-9 _-]/.test(valor)) continue;
      attrsLimpos.push(`${nome}="${escaparHtml(valor)}"`);
    }

    if (tagLower === 'a') {
      if (!attrsLimpos.some((a) => a.startsWith('href='))) return `<${tagLower}>`;
      attrsLimpos.push('target="_blank"', 'rel="noopener noreferrer"');
    }

    return attrsLimpos.length ? `<${tagLower} ${attrsLimpos.join(' ')}>` : `<${tagLower}>`;
  });
}

export function sanitizarConteudoArtigo(conteudo: string[] | undefined): string[] | undefined {
  if (!conteudo?.length) return conteudo;
  const unico = conteudo.length === 1 && conteudo[0]?.trim().startsWith('<');
  if (unico) return [sanitizarHtmlConteudo(conteudo[0])];
  return conteudo.map((p) => escaparHtml(p));
}

export function htmlSeguroParaEmail(texto: string): string {
  return escaparHtml(texto).replace(/\n/g, '<br>');
}
