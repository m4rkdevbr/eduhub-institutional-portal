import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, User, ArrowRight, Play, BookOpen, Mic2 } from 'lucide-react';
import { midiasHub } from '../../constants/midiasHub';
import { ArtigoHub } from '../../types';
import { useArtigosHubHome, usarListaArtigosHub } from '../../hooks/useArtigosHubHome';

const categoriaLabel: Record<string, string> = {
  neurodivergencia: 'Neurodivergência',
  saudeMentalAura: 'Saúde Mental',
  gestaoEvidencias: 'Gestão & Saeb',
  politicasBncc: 'BNCC & Políticas',
};

const categoriaCor: Record<string, string> = {
  neurodivergencia: 'bg-violet-600/90',
  saudeMentalAura: 'bg-emerald-600/90',
  gestaoEvidencias: 'bg-blue-600/90',
  politicasBncc: 'bg-amber-600/90',
};

function formatarData(data: string) {
  if (!data) return '';
  if (data.includes(' de ')) return data;
  try {
    return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return data;
  }
}

function IconeMidia({ tipo }: { tipo: ArtigoHub['tipoMidia'] }) {
  if (tipo === 'entrevista') return <Mic2 className="w-3.5 h-3.5" />;
  if (tipo === 'video') return <Play className="w-3.5 h-3.5 fill-current" />;
  return <BookOpen className="w-3.5 h-3.5" />;
}

export const HubArtigosGrid: React.FC = () => {
  const { data } = useArtigosHubHome();
  const artigos = usarListaArtigosHub(data);
  const destaque = artigos[0];
  const demais = artigos.slice(1);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between border-b border-[#E2DDD3] pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5A059] mb-1">Editorial</p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1526]">Artigos &amp; Análises</h2>
        </div>
        <span className="text-xs text-slate-500 font-medium">{artigos.length} publicações</span>
      </div>

      {destaque && (
        <article className="group relative rounded-3xl overflow-hidden border border-[#E2DDD3] shadow-md hover:shadow-xl transition-shadow min-h-[320px] sm:min-h-[380px]">
          <img
            src={destaque.imagemCapaUrl ?? midiasHub.fallbackCapa}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1526] via-[#0B1526]/60 to-transparent" />
          <div className="relative h-full flex flex-col justify-end p-6 sm:p-8 lg:p-10 min-h-[320px] sm:min-h-[380px]">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase text-white ${categoriaCor[destaque.categoria] ?? 'bg-[#112038]/90'}`}>
                {categoriaLabel[destaque.categoria] ?? destaque.categoria}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-[10px] font-bold uppercase">
                <IconeMidia tipo={destaque.tipoMidia} /> {destaque.tipoMidia}
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight max-w-3xl">
              <Link to={`/hub/${destaque.slugUrl}`} className="hover:text-[#D4AF37] transition-colors">
                {destaque.titulo}
              </Link>
            </h3>
            <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-3">
              {destaque.resumoExecutivo}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                {destaque.fotoAutorUrl ? (
                  <img src={destaque.fotoAutorUrl} alt="" className="w-6 h-6 rounded-full object-cover border border-white/30" />
                ) : (
                  <User className="w-3.5 h-3.5 text-[#C5A059]" />
                )}
                {destaque.autorNome}
              </span>
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#C5A059]" /> {destaque.tempoLeituraMinutos} min</span>
              {destaque.dataPublicacao && <span>{formatarData(destaque.dataPublicacao)}</span>}
            </div>
            <Link
              to={`/hub/${destaque.slugUrl}`}
              className="mt-5 inline-flex items-center gap-2 w-fit px-5 py-2.5 rounded-full bg-[#C5A059] text-[#0B1526] text-xs font-bold hover:bg-[#D4AF37] transition-colors"
            >
              Ler matéria completa <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </article>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6">
        {demais.map((artigo) => (
          <article
            key={artigo.idArtigo}
            className="group flex flex-col bg-white rounded-2xl border border-[#E2DDD3] overflow-hidden shadow-sm hover:shadow-lg hover:border-[#C5A059]/50 transition-all duration-300"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
              <img
                src={artigo.imagemCapaUrl ?? midiasHub.fallbackCapa}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase text-white ${categoriaCor[artigo.categoria] ?? 'bg-[#0B1526]/85'}`}>
                {categoriaLabel[artigo.categoria] ?? artigo.categoria}
              </span>
              {(artigo.tipoMidia === 'entrevista' || artigo.tipoMidia === 'video') && (
                <span className="absolute bottom-3 right-3 p-2 rounded-full bg-[#C5A059] text-[#0B1526] shadow-lg">
                  <Play className="w-4 h-4 fill-current" />
                </span>
              )}
            </div>
            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <p className="text-[10px] font-semibold text-[#8C6B23] uppercase tracking-wider mb-1.5">
                {formatarData(artigo.dataPublicacao)}
              </p>
              <h3 className="text-base font-bold text-[#0B1526] leading-snug group-hover:text-[#8C6B23] transition-colors line-clamp-2">
                <Link to={`/hub/${artigo.slugUrl}`}>{artigo.titulo}</Link>
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3 flex-1">{artigo.resumoExecutivo}</p>
              <div className="mt-4 pt-4 border-t border-[#F0EBE0] flex items-center justify-between text-[10px] text-slate-500">
                <span className="flex items-center gap-1.5 truncate max-w-[55%]">
                  {artigo.fotoAutorUrl ? (
                    <img src={artigo.fotoAutorUrl} alt="" className="w-5 h-5 rounded-full object-cover border border-[#E2DDD3] shrink-0" />
                  ) : (
                    <User className="w-3 h-3 shrink-0" />
                  )}
                  <span className="truncate">{artigo.autorNome}</span>
                </span>
                <span className="flex items-center gap-1 shrink-0"><Clock className="w-3 h-3" /> {artigo.tempoLeituraMinutos} min</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
