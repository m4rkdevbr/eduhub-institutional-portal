import React, { useState } from 'react';
import { Play, Youtube, X } from 'lucide-react';
import { midiasHub } from '../../constants/midiasHub';
import { extrairYoutubeId } from '../../helpers/youtube';
import { ehVideoArquivoLocal, temVideoReproduzivel } from '../../helpers/midiaVideo';
import { useArtigosHubHome, usarListaArtigosHub } from '../../hooks/useArtigosHubHome';

type VideoItem = {
  idArtigo: string;
  titulo: string;
  /** ID YouTube puro ou caminho /midias/... */
  videoRef: string;
  imagemCapaUrl?: string;
  autorNome?: string;
};

const fallbackVideos: VideoItem[] = [
  {
    idArtigo: 'v1',
    titulo: 'Depoimento — Educação 360° na rede pública',
    videoRef: 'dQw4w9WgXcQ',
    imagemCapaUrl: midiasHub.hero.educacao,
    autorNome: 'Equipe Acme',
  },
  {
    idArtigo: 'v2',
    titulo: 'Módulo Aura — Saúde mental escolar com IA ética',
    videoRef: 'dQw4w9WgXcQ',
    imagemCapaUrl: midiasHub.artigos.aura,
    autorNome: 'Inovação Acme',
  },
  {
    idArtigo: 'v3',
    titulo: 'Entrevista: Equidade territorial e Fundeb',
    videoRef: 'dQw4w9WgXcQ',
    imagemCapaUrl: midiasHub.artigos.equidade,
    autorNome: 'Beatriz Costa',
  },
];

function VideoPlayer({ video, destaque = false }: { video: VideoItem; destaque?: boolean }) {
  const [reproduzindo, setReproduzindo] = useState(false);
  const youtubeId = extrairYoutubeId(video.videoRef);
  const videoLocal = ehVideoArquivoLocal(video.videoRef);
  const podeReproduzir = Boolean(youtubeId || videoLocal);

  if (reproduzindo && youtubeId) {
    return (
      <div className={`relative bg-slate-900 ${destaque ? 'aspect-video' : 'aspect-video'}`}>
        <button
          type="button"
          onClick={() => setReproduzindo(false)}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
          aria-label="Fechar vídeo"
        >
          <X className="w-4 h-4" />
        </button>
        <iframe
          title={video.titulo}
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1`}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (reproduzindo && videoLocal) {
    return (
      <div className={`relative bg-slate-900 ${destaque ? 'aspect-video' : 'aspect-video'}`}>
        <button
          type="button"
          onClick={() => setReproduzindo(false)}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
          aria-label="Fechar vídeo"
        >
          <X className="w-4 h-4" />
        </button>
        <video
          src={video.videoRef}
          className="absolute inset-0 w-full h-full"
          controls
          autoPlay
          playsInline
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => podeReproduzir && setReproduzindo(true)}
      className={`group relative w-full overflow-hidden bg-slate-900 ${destaque ? 'aspect-video' : 'aspect-video'}`}
    >
      {videoLocal && !video.imagemCapaUrl ? (
        <video
          src={video.videoRef}
          className="absolute inset-0 w-full h-full object-cover opacity-90"
          muted
          playsInline
          preload="metadata"
        />
      ) : (
        <img
          src={video.imagemCapaUrl ?? (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : undefined)}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1526]/80 via-[#0B1526]/20 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#C5A059] text-[#0B1526] shadow-xl group-hover:scale-110 transition-transform">
          <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-1" />
        </span>
      </div>
      {!destaque && (
        <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
          <p className="text-xs font-bold text-white leading-snug line-clamp-2">{video.titulo}</p>
        </div>
      )}
    </button>
  );
}

export const HubVideosDestaque: React.FC = () => {
  const { data } = useArtigosHubHome();
  const artigos = usarListaArtigosHub(data);
  const comVideo = artigos
    .filter(
      (a) =>
        (a.tipoMidia === 'video' || a.tipoMidia === 'entrevista' || temVideoReproduzivel(a.videoYoutubeId)) &&
        temVideoReproduzivel(a.videoYoutubeId),
    )
    .map((a) => {
      const yt = extrairYoutubeId(a.videoYoutubeId);
      return {
        idArtigo: a.idArtigo,
        titulo: a.titulo,
        videoRef: yt ?? a.videoYoutubeId!,
        imagemCapaUrl: a.imagemCapaUrl,
        autorNome: a.autorNome,
      };
    });

  const videos = comVideo.length > 0 ? comVideo : (import.meta.env.DEV ? fallbackVideos : []);
  const principal = videos[0];
  const secundarios = videos.slice(1, 4);

  if (!principal) return null;

  return (
    <section className="mt-12 pt-10 border-t border-[#E2DDD3]">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 mb-1 flex items-center gap-1">
            <Youtube className="w-3.5 h-3.5" /> Canal Acme
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1526]">Vídeos &amp; Entrevistas</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-[#E2DDD3] bg-white shadow-md">
          <VideoPlayer video={principal} destaque />
          <div className="p-4 sm:p-5">
            <h3 className="text-base sm:text-lg font-bold text-[#0B1526] leading-snug">{principal.titulo}</h3>
            {principal.autorNome && (
              <p className="mt-1 text-xs text-slate-500">Apresentação: {principal.autorNome}</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          {secundarios.map((v) => (
            <div key={v.idArtigo} className="rounded-2xl overflow-hidden border border-[#E2DDD3] bg-white shadow-sm hover:shadow-md transition-shadow">
              <VideoPlayer video={v} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
