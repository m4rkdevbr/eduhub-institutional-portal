import React, { Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CarrosselHubHero } from './hub/CarrosselHubHero';
import { HubArtigosGrid } from './hub/HubArtigosGrid';
import { CaixaNoticiasLateral } from './hub/CaixaNoticiasLateral';
import { Building2, ArrowRight, Newspaper, Video, BookOpen, Users } from 'lucide-react';
import { TRAJETORIA_INSTITUCIONAL } from '../constants/trajetoriaInstitucional';
import { conteudoApi, queryKeys } from '../services/api';
import { ErrorBoundary } from './ErrorBoundary';
import { lazyRetry } from '../helpers/lazyRetry';

const HubVideosDestaque = lazyRetry(() =>
  import('./hub/HubVideosDestaque').then((m) => ({ default: m.HubVideosDestaque }))
);
const InstagramFeed = lazyRetry(() =>
  import('./InstagramFeed').then((m) => ({ default: m.InstagramFeed }))
);

interface HubNoticiasLayoutProps {
  aoAbrirInstitucional: () => void;
}

type HubMetricas = {
  decadasAtuacao: number;
  artigosPublicados: number;
  videosEntrevistas: number;
  redesAtendidas: number;
};

function formatarContagem(n: number, sufixoPlus = true): string {
  if (!Number.isFinite(n) || n < 0) return '—';
  if (n === 0) return '0';
  return sufixoPlus ? `${n}+` : String(n);
}

export const HubNoticiasLayout: React.FC<HubNoticiasLayoutProps> = ({ aoAbrirInstitucional }) => {
  const metricasQuery = useQuery({
    queryKey: queryKeys.hubMetricas,
    queryFn: async () => {
      const res = await conteudoApi.hubMetricas();
      return res.data.data as HubMetricas;
    },
    staleTime: 60_000,
    retry: 1,
  });

  const m = metricasQuery.data;
  const redes = Math.max(
    TRAJETORIA_INSTITUCIONAL.redesAtendidasMinimo,
    m?.redesAtendidas ?? TRAJETORIA_INSTITUCIONAL.redesAtendidasMinimo,
  );

  const statsHub = [
    {
      icone: Newspaper,
      valor: TRAJETORIA_INSTITUCIONAL.statValor,
      label: TRAJETORIA_INSTITUCIONAL.statLabel,
    },
    {
      icone: BookOpen,
      valor: m ? formatarContagem(m.artigosPublicados) : '…',
      label: 'Artigos publicados',
    },
    {
      icone: Video,
      valor: m ? formatarContagem(m.videosEntrevistas) : '…',
      label: 'Vídeos & entrevistas',
    },
    {
      icone: Users,
      valor: formatarContagem(redes),
      label: 'Redes atendidas',
    },
  ];

  return (
    <>
      <CarrosselHubHero />

      <div className="bg-[#112038] border-b border-[#C5A059]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-8">
            {statsHub.map(({ icone: Icone, valor, label }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/30">
                  <Icone className="w-4 h-4 text-[#D4AF37]" />
                </span>
                <div>
                  <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums">{valor}</p>
                  <p className="text-[10px] sm:text-xs text-slate-400 font-medium">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#F8F7F4] border-b border-[#E8E3D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-slate-600">
            <span className="font-bold text-[#0B1526]">Hub Acme</span> — Notícias, artigos, vídeos e mídia sobre educação pública, inclusão e compliance.
          </p>
          <button
            type="button"
            onClick={aoAbrirInstitucional}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E2DDD3] text-[#8C6B23] font-bold hover:border-[#C5A059] hover:bg-[#F4F1EA] transition-colors shadow-sm"
          >
            <Building2 className="w-3.5 h-3.5" /> Conheça as soluções Acme <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12">
          <div className="lg:col-span-8 space-y-2 min-w-0">
            <HubArtigosGrid />
            <ErrorBoundary titulo="Vídeos">
              <Suspense fallback={<div className="py-8 text-center text-xs text-slate-400">Carregando vídeos...</div>}>
                <HubVideosDestaque />
              </Suspense>
            </ErrorBoundary>
          </div>
          <div className="lg:col-span-4 min-w-0">
            <CaixaNoticiasLateral />
          </div>
        </div>
      </div>

      <ErrorBoundary titulo="Instagram">
        <Suspense fallback={<div className="py-10 text-center text-xs text-slate-400">Carregando feed...</div>}>
          <InstagramFeed />
        </Suspense>
      </ErrorBoundary>
    </>
  );
};
