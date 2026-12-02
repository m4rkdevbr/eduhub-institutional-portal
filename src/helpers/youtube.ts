export function extrairYoutubeId(valor?: string): string | null {
  if (!valor) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(valor)) return valor;
  try {
    const url = new URL(valor);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.replace(/^\//, '').slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const id = url.searchParams.get('v') || '';
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    return null;
  } catch {
    return null;
  }
}
