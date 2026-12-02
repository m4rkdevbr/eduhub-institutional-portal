import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Play, Newspaper, BookOpen, Film } from 'lucide-react';
import { conteudoApi, queryKeys } from '../../services/api';
import { midiasHub } from '../../constants/midiasHub';
import { TRAJETORIA_INSTITUCIONAL } from '../../constants/trajetoriaInstitucional';
import { resolverListaConteudo } from '../../helpers/conteudoFallback';

type ItemCarrossel = {
  idDestaque?: string;
  tipoItem: string;
  tituloExibicao: string;
  subtitulo?: string;
  imagemUrl?: string;
  linkUrl?: string;
  slugUrl?: string;
};

const fallbackCarrossel: ItemCarrossel[] = [
  {
    idDestaque: '1',
    tipoItem: 'noticia',
    tituloExibicao: TRAJETORIA_INSTITUCIONAL.carrosselHero,
    subtitulo: 'De intermediária a soluções proprietárias — foco em BNCC, Saeb e equidade territorial',
    imagemUrl: midiasHub.hero.institucional,
  },
  {
    idDestaque: '2',
    tipoItem: 'video',
    tituloExibicao: 'Depoimento — Rede Confessional Parceira',
    subtitulo: 'Parceria em inclusão, neurodivergência e equidade escolar',
    imagemUrl: midiasHub.hero.inclusao,
    linkUrl: 'https://www.youtube.com/',
  },
  {
    idDestaque: '3',
    tipoItem: 'artigo',
    tituloExibicao: 'ECA Digital e LGPD na gestão escolar',
    subtitulo: 'Conformidade e proteção de dados de menores em redes municipais',
    imagemUrl: midiasHub.hero.compliance,
    slugUrl: 'eca-digital-lgpd-gestao-escolar',
  },
  {
    idDestaque: '4',
    tipoItem: 'noticia',
    tituloExibicao: 'Prefeitura de Município Exemplo consolida diagnóstico Saeb em 100% das escolas',
    subtitulo: 'Case Educação 360° no Noroeste de Minas Gerais',
    imagemUrl: midiasHub.hero.caseMunicipioExemplo,
  },
];

const iconeTipo: Record<string, React.ReactNode> = {
  noticia: <Newspaper className="w-3 h-3" />,
  video: <Film className="w-3 h-3" />,
  artigo: <BookOpen className="w-3 h-3" />,
};

const labelTipo: Record<string, string> = {
  noticia: 'Notícia',
  video: 'Vídeo',
  artigo: 'Artigo',
};

/** Largura da miniatura + gap (w-14=56px + gap-1.5=6px) */
const THUMB_STEP_PX = 62;

export const CarrosselHubHero: React.FC = () => {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const trilhaRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.carrossel,
    queryFn: async () => {
      const res = await conteudoApi.carrossel();
      return res.data.data as ItemCarrossel[];
    },
    retry: 1,
  });

  const itens = resolverListaConteudo(data, fallbackCarrossel);
  const item = itens.length ? itens[indice % itens.length] : null;

  const anterior = useCallback(() => setIndice((i) => (i - 1 + itens.length) % itens.length), [itens.length]);
  const proximo = useCallback(() => setIndice((i) => (i + 1) % itens.length), [itens.length]);

  useEffect(() => {
    if (pausado || itens.length <= 1) return;
    const timer = setInterval(proximo, 6500);
    return () => clearInterval(timer);
  }, [pausado, proximo, itens.length]);

  // Trilha de miniaturas acompanha o slide ativo (sem scrollbar)
  useEffect(() => {
    const trilha = trilhaRef.current;
    if (!trilha || itens.length <= 1) return;
    const viewport = trilha.parentElement;
    if (!viewport) return;
    const viewportW = viewport.clientWidth;
    const target = indice * THUMB_STEP_PX - viewportW / 2 + 28;
    const max = Math.max(0, itens.length * THUMB_STEP_PX - viewportW);
    const x = Math.max(0, Math.min(target, max));
    trilha.style.transform = `translate3d(${-x}px, 0, 0)`;
  }, [indice, itens.length]);

  const acaoPrincipal = () => {
    if (!item) return;
    if (item.linkUrl) {
      if (item.linkUrl.startsWith('/')) {
        window.location.href = item.linkUrl;
        return;
      }
      window.open(item.linkUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (item.slugUrl) {
      window.location.href = `/hub/${item.slugUrl}`;
    }
  };

  if (!item) {
    return (
      <section className="relative w-full bg-[#0B1526] min-h-[280px] flex items-center justify-center">
        <p className="text-slate-400 text-sm">Carrossel em atualização</p>
      </section>
    );
  }

  return (
    <section
      className="relative w-full overflow-hidden bg-[#0B1526]"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      {/* Fundo — imagem mais visível, overlay mais leve */}
      <div className="absolute inset-0">
        {itens.map((slide, i) =>
          Math.abs(i - indice) <= 1 || i === indice ? (
            <img
              key={slide.idDestaque ?? i}
              src={slide.imagemUrl ?? midiasHub.fallbackCapa}
              alt=""
              fetchPriority={i === indice ? 'high' : 'low'}
              loading={i === indice ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                i === indice ? 'opacity-80' : 'opacity-0'
              }`}
            />
          ) : null
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1526]/85 via-[#0B1526]/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1526]/90 via-[#0B1526]/15 to-[#0B1526]/25" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-5 sm:pb-6 min-h-[380px] sm:min-h-[440px] lg:min-h-[520px] flex flex-col justify-end">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/25 border border-white/15 text-[#D4AF37] text-[9px] font-bold uppercase tracking-wider backdrop-blur-[2px]">
            {iconeTipo[item.tipoItem] ?? iconeTipo.noticia}
            Jornal Acme
          </span>
          {!isLoading && (
            <span className="text-[9px] text-white/55 uppercase tracking-wider font-semibold">
              {labelTipo[item.tipoItem] ?? item.tipoItem}
            </span>
          )}
        </div>

        <div className="flex items-end gap-3 lg:gap-5">
          <button
            type="button"
            onClick={anterior}
            className="hidden sm:flex p-2.5 rounded-full bg-black/25 hover:bg-[#C5A059]/35 border border-white/10 text-white shrink-0 mb-1 backdrop-blur-[2px] transition-colors"
            aria-label="Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 text-white pb-1 min-w-0">
            <h2 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.12] max-w-4xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
              {item.tituloExibicao}
            </h2>
            {item.subtitulo && (
              <p className="mt-3 text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
                {item.subtitulo}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {item.tipoItem === 'video' && (item.linkUrl || item.slugUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    if (item.linkUrl) {
                      if (item.linkUrl.startsWith('/')) {
                        window.location.href = item.linkUrl;
                        return;
                      }
                      window.open(item.linkUrl, '_blank', 'noopener,noreferrer');
                      return;
                    }
                    if (item.slugUrl) window.location.href = `/hub/${item.slugUrl}`;
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C5A059] text-[#0B1526] text-[11px] font-bold hover:bg-[#D4AF37] transition-colors shadow-lg shadow-black/20"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Assistir vídeo
                </button>
              )}
              {item.tipoItem !== 'video' && item.slugUrl && (
                <Link
                  to={`/hub/${item.slugUrl}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/12 border border-white/20 text-white text-[11px] font-bold hover:bg-white/20 transition-colors backdrop-blur-[2px]"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Ler matéria completa
                </Link>
              )}
              {item.tipoItem !== 'video' && !item.slugUrl && item.linkUrl?.startsWith('/hub/') && (
                <Link
                  to={item.linkUrl}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/12 border border-white/20 text-white text-[11px] font-bold hover:bg-white/20 transition-colors backdrop-blur-[2px]"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Ler matéria completa
                </Link>
              )}
              {item.tipoItem !== 'video' && item.linkUrl && !item.slugUrl && !item.linkUrl.startsWith('/hub/') && (
                <button
                  type="button"
                  onClick={acaoPrincipal}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C5A059] text-[#0B1526] text-[11px] font-bold hover:bg-[#D4AF37] transition-colors shadow-lg shadow-black/20"
                >
                  Saiba mais
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={proximo}
            className="hidden sm:flex p-2.5 rounded-full bg-black/25 hover:bg-[#C5A059]/35 border border-white/10 text-white shrink-0 mb-1 backdrop-blur-[2px] transition-colors"
            aria-label="Próximo"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Base: indicadores + filmstrip discreto (sem scrollbar) */}
        <div className="mt-6 sm:mt-7 flex items-end gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5 shrink-0 pb-1.5" role="tablist" aria-label="Slides do carrossel">
            {itens.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === indice}
                onClick={() => setIndice(i)}
                className={`h-0.5 rounded-full transition-all duration-300 ${
                  i === indice ? 'w-7 bg-[#C5A059]' : 'w-1.5 bg-white/35 hover:bg-white/55'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

          <div className="hidden sm:block flex-1 min-w-0 overflow-hidden">
            <div
              ref={trilhaRef}
              className="flex items-center gap-1.5 will-change-transform transition-transform duration-500 ease-out"
              style={{ width: 'max-content' }}
            >
              {itens.map((slide, i) => (
                <button
                  key={slide.idDestaque ?? i}
                  type="button"
                  onClick={() => setIndice(i)}
                  title={slide.tituloExibicao}
                  aria-label={slide.tituloExibicao}
                  aria-current={i === indice ? 'true' : undefined}
                  className={`relative shrink-0 w-14 h-8 rounded-md overflow-hidden transition-all duration-300 ${
                    i === indice
                      ? 'ring-1 ring-[#C5A059] opacity-100 scale-105'
                      : 'opacity-45 hover:opacity-80 ring-1 ring-white/10'
                  }`}
                >
                  <img
                    src={slide.imagemUrl ?? midiasHub.fallbackCapa}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  {i === indice && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#C5A059]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <span className="hidden md:inline text-[9px] font-semibold text-white/40 tabular-nums shrink-0 pb-1.5">
            {String(indice + 1).padStart(2, '0')} / {String(itens.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    </section>
  );
};
