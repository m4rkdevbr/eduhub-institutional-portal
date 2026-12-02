import { extrairYoutubeId } from './youtube';

/** Vídeo enviado ao CMS (/midias/...) */
export function ehVideoArquivoLocal(valor?: string | null): boolean {
  if (!valor) return false;
  if (!valor.startsWith('/midias/') || valor.includes('..')) return false;
  return /\.(mp4|webm|mov)(\?|$)/i.test(valor);
}

/** YouTube ID/URL ou arquivo local reproduzível */
export function temVideoReproduzivel(valor?: string | null): boolean {
  return Boolean(extrairYoutubeId(valor ?? undefined) || ehVideoArquivoLocal(valor));
}
