import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bell, TrendingUp, Mail, ChevronRight, Flame, Instagram, Linkedin, Youtube, Calendar } from 'lucide-react';
import { conteudoApi, queryKeys, publicoApi } from '../../services/api';
import { midiasHub } from '../../constants/midiasHub';
import { toast } from 'sonner';
import { obterTokenRecaptcha } from '../../helpers/recaptcha';
import { useArtigosHubHome, usarListaArtigosHub } from '../../hooks/useArtigosHubHome';

type ArtigoSidebar = {
  slugUrl: string;
  titulo: string;
  categoria: string;
  imagemCapaUrl?: string;
  dataPublicacao?: string;
  tipoMidia?: string;
};

const categoriaLabel: Record<string, string> = {
  neurodivergencia: 'Inclusão',
  saudeMentalAura: 'Saúde Mental',
  gestaoEvidencias: 'Saeb & Gestão',
  politicasBncc: 'BNCC',
};

function formatarDataCurta(data?: string) {
  if (!data) return '';
  if (data.includes(' de ')) return data.split(' de ').slice(0, 2).join(' ');
  try {
    return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  } catch {
    return data;
  }
}

export const CaixaNoticiasLateral: React.FC = () => {
  const [emailNews, setEmailNews] = React.useState('');

  const { data: carrossel } = useQuery({
    queryKey: queryKeys.carrossel,
    queryFn: async () =>
      (await conteudoApi.carrossel()).data.data as {
        tituloExibicao: string;
        subtitulo?: string;
        tipoItem: string;
        imagemUrl?: string;
        linkUrl?: string;
      }[],
    retry: 1,
  });

  const { data: artigosApi } = useArtigosHubHome();
  const artigos = usarListaArtigosHub(artigosApi) as ArtigoSidebar[];
  const ultimasNoticias = artigos.slice(0, 6);
  const destaquePrincipal = ultimasNoticias[0];
  const demaisNoticias = ultimasNoticias.slice(1);
  const destaques = carrossel?.length ? carrossel : [];

  const inscrever = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailNews) return;
    try {
      const recaptchaToken = await obterTokenRecaptcha('newsletter');
      await publicoApi.newsletter({ emailInscrito: emailNews, recaptchaToken });
      toast.success('Inscrição na newsletter realizada!');
      setEmailNews('');
    } catch {
      toast.error('Erro ao inscrever');
    }
  };

  return (
    <aside className="space-y-5 lg:sticky lg:top-28">
      {destaquePrincipal && (
        <div className="rounded-2xl overflow-hidden border border-[#C5A059]/40 shadow-lg">
          <Link to={`/hub/${destaquePrincipal.slugUrl}`} className="block group">
            <div className="relative aspect-[16/10]">
              <img
                src={destaquePrincipal.imagemCapaUrl ?? midiasHub.fallbackCapa}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1526] via-[#0B1526]/40 to-transparent" />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#C5A059] text-[#0B1526] text-[10px] font-bold uppercase">
                <Flame className="w-3 h-3" /> Em alta
              </span>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-sm font-extrabold text-white leading-snug line-clamp-3 group-hover:text-[#D4AF37] transition-colors">
                  {destaquePrincipal.titulo}
                </p>
              </div>
            </div>
          </Link>
        </div>
      )}

      <div className="bg-[#112038] text-white rounded-2xl p-5 border border-[#C5A059]/30 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider">Últimas Notícias</h3>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">{ultimasNoticias.length} itens</span>
        </div>
        <ul className="space-y-0">
          {demaisNoticias.map((item, i) => (
            <li key={item.slugUrl ?? i} className="border-b border-white/10 last:border-0">
              <Link
                to={`/hub/${item.slugUrl}`}
                className="flex gap-3 py-3 group hover:bg-white/5 -mx-2 px-2 rounded-lg transition-colors"
              >
                {item.imagemCapaUrl && (
                  <img
                    src={item.imagemCapaUrl}
                    alt=""
                    className="w-14 h-14 rounded-lg object-cover shrink-0 border border-white/10"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-white group-hover:text-[#D4AF37] leading-snug line-clamp-2 transition-colors">
                    {item.titulo}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="px-1.5 py-0.5 rounded bg-white/10 text-[#D4AF37] font-bold uppercase">
                      {categoriaLabel[item.categoria] ?? item.categoria}
                    </span>
                    {item.dataPublicacao && (
                      <span className="flex items-center gap-0.5">
                        <Calendar className="w-3 h-3" /> {formatarDataCurta(item.dataPublicacao)}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#D4AF37] shrink-0 self-center transition-colors" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {destaques.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-[#E2DDD3] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#C5A059]" />
            <h3 className="text-sm font-extrabold text-[#0B1526]">Em Destaque no Carrossel</h3>
          </div>
          <ul className="space-y-3">
            {destaques.slice(0, 4).map((d, i) => (
              <li key={i} className="flex gap-3 items-start group">
                {d.imagemUrl ? (
                  <img src={d.imagemUrl} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                ) : (
                  <span className="w-12 h-12 rounded-lg bg-[#F4F1EA] flex items-center justify-center shrink-0 text-[#C5A059] font-bold text-xs">
                    {i + 1}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0B1526] leading-snug group-hover:text-[#8C6B23] transition-colors">
                    {d.tituloExibicao}
                  </p>
                  {d.subtitulo && (
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{d.subtitulo}</p>
                  )}
                  {d.linkUrl && (
                    <a
                      href={d.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-bold text-[#8C6B23] mt-1 inline-block hover:underline"
                    >
                      Ver vídeo →
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-gradient-to-br from-[#F4F1EA] via-white to-[#F8F7F4] rounded-2xl p-5 border border-[#C5A059]/30 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="w-4 h-4 text-[#8C6B23]" />
          <h3 className="text-sm font-extrabold text-[#0B1526]">Newsletter Acme</h3>
        </div>
        <p className="text-[11px] text-slate-600 mb-4 leading-relaxed">
          Pílulas semanais sobre educação pública, Saeb, inclusão e compliance — direto para gestores e equipes pedagógicas.
        </p>
        <form onSubmit={inscrever} className="flex flex-col gap-2">
          <input
            type="email"
            required
            value={emailNews}
            onChange={(e) => setEmailNews(e.target.value)}
            placeholder="seu@email.gov.br"
            className="px-3 py-2.5 text-xs border border-[#E2DDD3] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40"
          />
          <button
            type="submit"
            className="py-2.5 bg-[#0B1526] text-white text-xs font-bold rounded-xl hover:bg-[#112038] transition-colors shadow-sm"
          >
            Inscrever-se gratuitamente
          </button>
        </form>
      </div>

      <div className="rounded-2xl p-4 border border-[#E2DDD3] bg-white">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">Siga a Acme</p>
        <div className="flex gap-2">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 text-white text-[10px] font-bold hover:opacity-90 transition-opacity"
          >
            <Instagram className="w-3.5 h-3.5" /> Instagram
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-600 text-white text-[10px] font-bold hover:opacity-90 transition-opacity"
          >
            <Youtube className="w-3.5 h-3.5" /> YouTube
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#0A66C2] text-white text-[10px] font-bold hover:opacity-90 transition-opacity"
          >
            <Linkedin className="w-3.5 h-3.5" /> LinkedIn
          </a>
        </div>
      </div>
    </aside>
  );
};
