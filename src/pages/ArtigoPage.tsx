import React from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ArrowLeft, Clock, User, Eye } from 'lucide-react';
import { conteudoApi, adminApi, queryKeys } from '../services/api';
import { SeoHead } from '../components/SeoHead';
import { TRAJETORIA_INSTITUCIONAL } from '../constants/trajetoriaInstitucional';
import { renderizarConteudoArtigo } from '../helpers/conteudoArtigo';
import { extrairYoutubeId } from '../helpers/youtube';
import { ehVideoArquivoLocal } from '../helpers/midiaVideo';
import { labelCategoriaHub } from '../constants/hubCms';

export default function ArtigoPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const modoPreview = searchParams.get('preview') === '1';

  const { data: artigo, isLoading, isError, error } = useQuery({
    queryKey: [...queryKeys.artigo(slug!), modoPreview ? 'preview' : 'publico'],
    queryFn: async () => {
      if (modoPreview) {
        const res = await adminApi.previewArtigo(slug!);
        return res.data.data;
      }
      const res = await conteudoApi.artigo(slug!);
      return res.data.data;
    },
    enabled: !!slug,
    retry: modoPreview ? 0 : 1,
  });

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const urlArtigo = `${siteUrl}/hub/${slug}${modoPreview ? '?preview=1' : ''}`;
  const imagemOg = artigo?.imagemCapaUrl
    ? artigo.imagemCapaUrl.startsWith('http')
      ? artigo.imagemCapaUrl
      : `${siteUrl}${artigo.imagemCapaUrl}`
    : undefined;

  const statusHttp = axios.isAxiosError(error) ? error.response?.status : undefined;
  const sessaoExpiradaPreview = Boolean(modoPreview && (statusHttp === 401 || statusHttp === 403));

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  if (sessaoExpiradaPreview) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <p className="font-bold text-[#0B1526]">Sessão expirada para o preview</p>
        <p className="text-sm text-slate-600 mt-2 max-w-md">
          Faça login novamente no CMS e abra o preview outra vez. Sem autenticação o rascunho não pode ser exibido.
        </p>
        <Link to="/login?destino=cms" className="mt-4 text-[#8C6B23] font-bold">
          Ir para o login
        </Link>
      </div>
    );
  }
  if (isError || !artigo) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p>{modoPreview ? 'Artigo não encontrado para preview' : 'Artigo não encontrado'}</p>
        <Link to="/" className="mt-4 text-[#8C6B23] font-bold">Voltar</Link>
      </div>
    );
  }

  const conteudoRender = renderizarConteudoArtigo((artigo.conteudoFormatado as string[]) ?? []);
  const tagsSeo = (artigo.tagsSeo as string[]) ?? [];
  const youtubeId = extrairYoutubeId(artigo.videoYoutubeId);
  const videoLocal = ehVideoArquivoLocal(artigo.videoYoutubeId);

  return (
    <article className="min-h-screen bg-[#FBF9F5]">
      <SeoHead
        title={`${artigo.titulo} | Acme Educação`}
        description={artigo.resumoExecutivo || TRAJETORIA_INSTITUCIONAL.metaDescricao}
        image={imagemOg}
        url={urlArtigo}
        type="article"
        keywords={tagsSeo}
        noIndex={modoPreview || !artigo.publicado}
      />

      {modoPreview && (
        <div className="bg-amber-100 border-b border-amber-300 text-amber-900 text-xs font-bold text-center py-2 flex items-center justify-center gap-2">
          <Eye className="w-3.5 h-3.5" /> Modo preview — rascunho ou agendado (não indexado)
        </div>
      )}

      <header className="bg-white border-b border-[#E2DDD3] py-4 px-4">
        <div className="max-w-3xl mx-auto">
          <Link to="/#hubConteudoSecao" className="inline-flex items-center gap-1 text-sm text-[#8C6B23] font-bold hover:underline">
            <ArrowLeft className="w-4 h-4" /> Hub de conteúdo
          </Link>
        </div>
      </header>

      {artigo.imagemCapaUrl && (
        <div className="max-w-4xl mx-auto px-4 pt-8">
          <img
            src={artigo.imagemCapaUrl}
            alt=""
            className="w-full rounded-2xl border border-[#E2DDD3] object-cover max-h-[420px]"
          />
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 py-10">
        <span className="text-xs font-bold uppercase text-[#8C6B23]">{labelCategoriaHub(artigo.categoria)}</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1526] mt-2">{artigo.titulo}</h1>

        <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-500">
          <span className="flex items-center gap-2">
            {artigo.fotoAutorUrl ? (
              <img
                src={artigo.fotoAutorUrl}
                alt={artigo.autorNome || 'Autor'}
                className="w-8 h-8 rounded-full object-cover border border-[#E2DDD3]"
              />
            ) : (
              <User className="w-3.5 h-3.5" />
            )}
            {artigo.autorNome}
            {artigo.autorCargo ? ` · ${artigo.autorCargo}` : ''}
          </span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {artigo.tempoLeituraMinutos} min</span>
        </div>

        {tagsSeo.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {tagsSeo.map((tag) => (
              <span key={tag} className="px-2.5 py-1 rounded-full bg-[#F4F1EA] text-[10px] font-bold text-[#8C6B23] border border-[#E2DDD3]">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {youtubeId && (
          <div className="mt-8 aspect-video rounded-2xl overflow-hidden border border-[#E2DDD3]">
            <iframe
              title={artigo.titulo}
              src={`https://www.youtube.com/embed/${youtubeId}`}
              className="w-full h-full"
              allowFullScreen
            />
          </div>
        )}

        {!youtubeId && videoLocal && (
          <div className="mt-8 aspect-video rounded-2xl overflow-hidden border border-[#E2DDD3] bg-slate-900">
            <video
              src={artigo.videoYoutubeId!}
              poster={artigo.imagemCapaUrl || undefined}
              className="w-full h-full"
              controls
              playsInline
              preload="metadata"
            />
          </div>
        )}

        <p className="mt-8 text-lg text-slate-700 font-medium">{artigo.resumoExecutivo}</p>

        <div className="mt-6 text-slate-700 leading-relaxed prose prose-slate max-w-none">
          {conteudoRender.tipo === 'html' ? (
            <div dangerouslySetInnerHTML={{ __html: conteudoRender.html ?? '' }} />
          ) : (
            conteudoRender.paragrafos?.map((p, i) => <p key={i}>{p}</p>)
          )}
        </div>

        {artigo.destaqueCitacao && (
          <blockquote className="mt-8 border-l-4 border-[#C5A059] pl-4 italic text-[#112038] font-medium">
            {artigo.destaqueCitacao}
          </blockquote>
        )}
      </div>
    </article>
  );
}
