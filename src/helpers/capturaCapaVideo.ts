/**
 * Extrai um frame do vídeo (mesmo domínio /midias) e devolve um File JPEG
 * para upload como capa da publicação.
 */
export async function capturarFrameVideoComoArquivo(
  videoUrl: string,
  opcoes?: { segundo?: number; nomeArquivo?: string; qualidade?: number },
): Promise<File> {
  if (!videoUrl || !videoUrl.startsWith('/')) {
    throw new Error('URL de vídeo local inválida para captura de capa');
  }

  return new Promise<File>((resolve, reject) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    // Mesmo domínio — evita taint do canvas
    video.crossOrigin = 'anonymous';

    let finalizado = false;
    const limpar = () => {
      video.removeAttribute('src');
      video.load();
      video.remove();
    };

    const falhar = (msg: string) => {
      if (finalizado) return;
      finalizado = true;
      limpar();
      reject(new Error(msg));
    };

    const concluir = (file: File) => {
      if (finalizado) return;
      finalizado = true;
      limpar();
      resolve(file);
    };

    const timer = window.setTimeout(() => falhar('Tempo esgotado ao gerar capa do vídeo'), 25_000);

    video.onerror = () => {
      window.clearTimeout(timer);
      falhar('Não foi possível carregar o vídeo para extrair a capa');
    };

    video.onloadedmetadata = () => {
      const duracao = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
      const alvo =
        opcoes?.segundo != null
          ? Math.min(Math.max(0.05, opcoes.segundo), Math.max(0.05, duracao - 0.05))
          : Math.min(Math.max(0.3, duracao * 0.08), Math.max(0.3, duracao - 0.05));
      try {
        video.currentTime = alvo;
      } catch {
        window.clearTimeout(timer);
        falhar('Falha ao posicionar o frame do vídeo');
      }
    };

    video.onseeked = () => {
      window.clearTimeout(timer);
      try {
        const w = video.videoWidth || 1280;
        const h = video.videoHeight || 720;
        if (w < 2 || h < 2) {
          falhar('Dimensões do vídeo inválidas');
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          falhar('Canvas indisponível neste navegador');
          return;
        }
        ctx.drawImage(video, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              falhar('Falha ao gerar imagem da capa');
              return;
            }
            const nome = opcoes?.nomeArquivo ?? `capa-video-${Date.now()}.jpg`;
            concluir(new File([blob], nome, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          opcoes?.qualidade ?? 0.88,
        );
      } catch (e) {
        falhar(e instanceof Error ? e.message : 'Erro ao capturar capa');
      }
    };

    video.src = videoUrl;
  });
}

export function ehVideoArquivoLocalUrl(valor?: string | null): boolean {
  if (!valor) return false;
  if (!valor.startsWith('/midias/') || valor.includes('..')) return false;
  return /\.(mp4|webm|mov)(\?|$)/i.test(valor);
}
