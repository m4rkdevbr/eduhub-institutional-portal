import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Instagram, ExternalLink, Heart, MessageCircle } from 'lucide-react';
import { conteudoApi, queryKeys } from '../services/api';
import { midiasHub } from '../constants/midiasHub';
import { TRAJETORIA_INSTITUCIONAL } from '../constants/trajetoriaInstitucional';
import { resolverListaConteudo } from '../helpers/conteudoFallback';

const fallbackPosts = [
  { id: 'post1', caption: TRAJETORIA_INSTITUCIONAL.instagramPost, mediaUrl: midiasHub.instagram.post1, permalink: 'https://instagram.com/' },
  { id: 'post2', caption: 'Educação 360°: diagnóstico contínuo e evidências', mediaUrl: midiasHub.instagram.post2, permalink: 'https://instagram.com/' },
  { id: 'post3', caption: 'Inclusão e neurodivergência — PDI com validade técnica', mediaUrl: midiasHub.instagram.post3, permalink: 'https://instagram.com/' },
  { id: 'post4', caption: 'Módulo Aura: IA ética para saúde mental escolar', mediaUrl: midiasHub.instagram.post4, permalink: 'https://instagram.com/' },
  { id: 'post5', caption: 'Case Município Exemplo-MG: 100% das escolas com Saeb padronizado', mediaUrl: midiasHub.instagram.post5, permalink: 'https://instagram.com/' },
  { id: 'post6', caption: 'Compliance Lei 14.133 — atas com segurança jurídica', mediaUrl: midiasHub.instagram.post6, permalink: 'https://instagram.com/' },
];

export const InstagramFeed: React.FC = () => {
  const { data } = useQuery({
    queryKey: queryKeys.instagram,
    queryFn: async () => {
      const res = await conteudoApi.instagram();
      return res.data.data as { id: string; caption: string; mediaUrl: string; permalink: string }[];
    },
    retry: 1,
  });

  const posts = resolverListaConteudo(data, fallbackPosts);

  return (
    <section className="py-14 sm:py-16 bg-[#0B1526] border-t border-[#C5A059]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37] mb-2 flex items-center gap-2">
              <Instagram className="w-4 h-4" /> Redes Sociais
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">Acme no Instagram</h3>
            <p className="mt-2 text-sm text-slate-400 max-w-lg">
              Acompanhe bastidores, cases de clientes e novidades do ecossistema educacional Acme.
            </p>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white text-xs font-bold hover:opacity-90 transition-opacity shadow-lg w-fit"
          >
            @eduhubsolucoes <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {posts.map((post) => (
            <a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square rounded-2xl overflow-hidden border border-white/10 bg-[#112038]"
            >
              <img
                src={post.mediaUrl}
                alt={post.caption}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1526] via-[#0B1526]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                <p className="text-[10px] text-white line-clamp-3 leading-relaxed font-medium">{post.caption}</p>
                <div className="flex items-center gap-3 mt-2 text-white/80">
                  <Heart className="w-3.5 h-3.5" />
                  <MessageCircle className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                <Instagram className="w-3.5 h-3.5 text-white" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
