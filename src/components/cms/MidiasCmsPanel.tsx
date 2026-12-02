import React, { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Eye, Play, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { adminApi, queryKeys } from '../../services/api';
import { MIDIA_UPLOAD_MAX_BYTES, MIDIA_UPLOAD_MAX_MB } from '../../constants/uploadMidia';
import { CATEGORIAS_HUB, slugifyTitulo } from '../../constants/hubCms';
import { capturarFrameVideoComoArquivo } from '../../helpers/capturaCapaVideo';
import type { ArtigoHub } from '../../types';

async function gerarEEnviarCapaDoVideo(videoUrl: string): Promise<string> {
  const arquivo = await capturarFrameVideoComoArquivo(videoUrl, {
    nomeArquivo: `capa-${Date.now()}.jpg`,
  });
  const { data } = await adminApi.uploadMidia(arquivo);
  const url = data?.data?.url;
  if (!url || typeof url !== 'string') {
    throw new Error('Upload da capa do vídeo falhou');
  }
  return url;
}

interface MidiaItem {
  nomeArquivo: string;
  url: string;
  tamanhoBytes: number;
  dataModificacao: string;
}

function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ehArquivoVideo(nomeOuUrl: string) {
  return /\.(mp4|webm|mov)(\?|$)/i.test(nomeOuUrl);
}

function tituloSugeridoDoArquivo(nomeArquivo: string) {
  const base = nomeArquivo.replace(/\.[^.]+$/, '').replace(/^\d+-/, '');
  return base
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Novo vídeo Acme';
}

export function MidiasCmsPanel() {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const [midiaPublicar, setMidiaPublicar] = useState<MidiaItem | null>(null);
  const [titulo, setTitulo] = useState('');
  const [resumo, setResumo] = useState('');
  const [categoria, setCategoria] = useState<(typeof CATEGORIAS_HUB)[number]['value']>('gestaoEvidencias');
  const [autorNome, setAutorNome] = useState('Equipe Acme');
  const [filtro, setFiltro] = useState<'todos' | 'videos' | 'imagens'>('todos');

  const query = useQuery({
    queryKey: queryKeys.adminMidias,
    queryFn: async () => (await adminApi.listarMidias()).data.data as MidiaItem[],
  });

  const artigosQuery = useQuery({
    queryKey: queryKeys.adminArtigos({ page: 1, perPage: 50, videos: true }),
    queryFn: async () => {
      const { data } = await adminApi.artigos({ page: 1, perPage: 50 });
      return (data.data as ArtigoHub[]) ?? [];
    },
  });

  const artigoPorUrlVideo = useMemo(() => {
    const map = new Map<string, ArtigoHub>();
    for (const a of artigosQuery.data ?? []) {
      if (a.videoYoutubeId && ehArquivoVideo(a.videoYoutubeId)) {
        map.set(a.videoYoutubeId, a);
      }
    }
    return map;
  }, [artigosQuery.data]);

  const invalidarAposPublicacao = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.adminArtigos() });
    queryClient.invalidateQueries({ queryKey: ['artigos'] });
    queryClient.invalidateQueries({ queryKey: queryKeys.carrossel });
  };

  const publicarMutation = useMutation({
    mutationFn: async () => {
      if (!midiaPublicar) throw new Error('Sem mídia');
      const tituloFinal = titulo.trim();
      if (!tituloFinal) throw new Error('Informe o título');
      let slug = slugifyTitulo(tituloFinal);
      if (!slug) slug = `video-${Date.now()}`;
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

      // Capa = frame real do vídeo enviado
      const imagemCapaUrl = await gerarEEnviarCapaDoVideo(midiaPublicar.url);

      const existente = artigoPorUrlVideo.get(midiaPublicar.url);
      if (existente) {
        const { data } = await adminApi.atualizarArtigo(existente.idArtigo, {
          titulo: tituloFinal,
          resumoExecutivo: resumo.trim() || `Vídeo publicado: ${tituloFinal}`,
          categoria,
          autorNome: autorNome.trim() || 'Equipe Acme',
          tipoMidia: 'video',
          videoYoutubeId: midiaPublicar.url,
          imagemCapaUrl,
          publicado: true,
          dataPublicacao: new Date().toISOString(),
        });
        return data.data as ArtigoHub;
      }

      const { data } = await adminApi.criarArtigo({
        titulo: tituloFinal,
        slugUrl: slug,
        categoria,
        tempoLeituraMinutos: 5,
        dataPublicacao: new Date().toISOString(),
        autorNome: autorNome.trim() || 'Equipe Acme',
        autorCargo: 'Acme Educação',
        resumoExecutivo: resumo.trim() || `Vídeo publicado: ${tituloFinal}`,
        conteudoFormatado: ['<p>Assista ao vídeo completo nesta página.</p>'],
        tipoMidia: 'video',
        videoYoutubeId: midiaPublicar.url,
        imagemCapaUrl,
        fotoAutorUrl: null,
        tagsSeo: ['video', 'hub'],
        publicado: true,
      });
      return data.data as ArtigoHub;
    },
    onSuccess: (artigo) => {
      invalidarAposPublicacao();
      void artigosQuery.refetch();
      toast.success(`Vídeo publicado no hub: /hub/${artigo.slugUrl}`);
      setMidiaPublicar(null);
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        const msg =
          (err.response?.data as { message?: string } | undefined)?.message ||
          'Erro ao publicar vídeo';
        toast.error(msg);
        return;
      }
      toast.error(err instanceof Error ? err.message : 'Erro ao publicar vídeo');
    },
  });

  const despublicarMutation = useMutation({
    mutationFn: async (artigo: ArtigoHub) => {
      await adminApi.atualizarArtigo(artigo.idArtigo, { publicado: false });
      return artigo;
    },
    onSuccess: () => {
      invalidarAposPublicacao();
      void artigosQuery.refetch();
      toast.success('Vídeo despublicado do hub');
    },
    onError: () => toast.error('Erro ao despublicar'),
  });

  const excluirMutation = useMutation({
    mutationFn: (nome: string) => adminApi.excluirMidia(nome),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminMidias });
      toast.success('Arquivo excluído');
    },
    onError: () => toast.error('Erro ao excluir arquivo'),
  });

  const copiarUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast.success('URL copiada');
  };

  const abrirPublicar = (m: MidiaItem) => {
    const existente = artigoPorUrlVideo.get(m.url);
    setMidiaPublicar(m);
    setTitulo(existente?.titulo ?? tituloSugeridoDoArquivo(m.nomeArquivo));
    setResumo(existente?.resumoExecutivo ?? '');
    setCategoria((existente?.categoria as (typeof CATEGORIAS_HUB)[number]['value']) || 'gestaoEvidencias');
    setAutorNome(existente?.autorNome || 'Equipe Acme');
  };

  const enviarArquivo = async (file: File) => {
    if (file.size > MIDIA_UPLOAD_MAX_BYTES) {
      toast.error(`Arquivo maior que ${MIDIA_UPLOAD_MAX_MB} MB`);
      return;
    }
    setEnviando(true);
    try {
      await adminApi.uploadMidia(file);
      queryClient.invalidateQueries({ queryKey: queryKeys.adminMidias });
      toast.success('Upload concluído');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg =
          (err.response?.data as { message?: string } | undefined)?.message ||
          (err.code === 'ECONNABORTED' ? 'Tempo esgotado no upload' : null);
        toast.error(msg || 'Falha no upload');
      } else {
        toast.error('Falha no upload');
      }
    } finally {
      setEnviando(false);
    }
  };

  const midias = (query.data ?? []).filter((m) => {
    const video = ehArquivoVideo(m.nomeArquivo);
    if (filtro === 'videos') return video;
    if (filtro === 'imagens') return !video;
    return true;
  });

  const inputClasse = 'w-full px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs focus:outline-none focus:border-[#C5A059]';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#D8D2C4] rounded-2xl p-4">
        <div>
          <h3 className="text-sm font-bold text-[#0E1B33]">Biblioteca de mídias</h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Arquivos em /midias/hub/cms — reutilize a URL ou publique vídeos no hub (seção Vídeos &amp; Entrevistas).
          </p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex rounded-xl border border-[#D8D2C4] overflow-hidden text-[10px] font-bold">
            {([
              ['todos', 'Todos'],
              ['videos', 'Vídeos'],
              ['imagens', 'Imagens'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFiltro(id)}
                className={`px-2.5 py-1.5 ${filtro === id ? 'bg-[#112038] text-white' : 'bg-white text-slate-600'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => query.refetch()} className="p-2 rounded-xl border hover:bg-slate-50">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={enviando}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#112038] text-white text-xs font-bold disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" /> {enviando ? 'Enviando...' : 'Upload'}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void enviarArquivo(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {query.isLoading && <p className="text-xs text-slate-500">Carregando mídias...</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {midias.map((m) => {
          const video = ehArquivoVideo(m.nomeArquivo);
          const artigo = artigoPorUrlVideo.get(m.url);
          const publicado = Boolean(artigo?.publicado);

          return (
            <div key={m.nomeArquivo} className="bg-white border border-[#EAE6DC] rounded-xl overflow-hidden shadow-sm flex flex-col">
              <div className="aspect-video bg-[#F4F1EA] flex items-center justify-center overflow-hidden relative">
                {video ? (
                  <video src={m.url} className="w-full h-full object-cover" muted playsInline preload="metadata" />
                ) : (
                  <img src={m.url} alt="" className="w-full h-full object-cover" />
                )}
                {publicado && (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[8px] font-bold uppercase tracking-wide">
                    No hub
                  </span>
                )}
              </div>
              <div className="p-2 space-y-1.5 flex-1 flex flex-col">
                <p className="text-[9px] font-mono text-slate-600 truncate" title={m.nomeArquivo}>
                  {m.nomeArquivo}
                </p>
                <p className="text-[9px] text-slate-400">{formatarTamanho(m.tamanhoBytes)}</p>
                {artigo && (
                  <p className="text-[9px] text-slate-500 truncate" title={artigo.titulo}>
                    {publicado ? 'Publicado:' : 'Rascunho:'} {artigo.titulo}
                  </p>
                )}
                <div className="flex flex-wrap gap-1 pt-1 mt-auto">
                  {video && (
                    <button
                      type="button"
                      onClick={() => abrirPublicar(m)}
                      className="flex-1 min-w-[72px] py-1.5 rounded-lg bg-[#C5A059] text-[#0B1526] text-[9px] font-bold inline-flex items-center justify-center gap-1 hover:bg-[#D4AF37]"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      {publicado ? 'Atualizar' : 'Publicar'}
                    </button>
                  )}
                  {publicado && artigo && (
                    <>
                      <Link
                        to={`/hub/${artigo.slugUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg border text-slate-600 hover:border-[#C5A059]"
                        title="Ver no hub"
                      >
                        <Eye className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => despublicarMutation.mutate(artigo)}
                        disabled={despublicarMutation.isPending}
                        className="px-1.5 py-1 rounded-lg border border-amber-200 text-amber-800 text-[9px] font-bold"
                        title="Despublicar do hub"
                      >
                        Tirar do ar
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => void copiarUrl(m.url)}
                    className="py-1.5 px-2 rounded-lg border text-[9px] font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Excluir este arquivo da biblioteca?')) {
                        excluirMutation.mutate(m.nomeArquivo);
                      }
                    }}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600"
                    title="Excluir"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!query.isLoading && midias.length === 0 && (
        <p className="text-sm text-slate-500 text-center py-8">
          {filtro === 'videos'
            ? 'Nenhum vídeo na biblioteca. Faça upload de MP4/WebM acima.'
            : 'Nenhum arquivo na biblioteca. Faça upload acima.'}
        </p>
      )}

      {midiaPublicar && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Publicar vídeo no hub"
          onClick={() => !publicarMutation.isPending && setMidiaPublicar(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#EAE6DC]">
              <div>
                <h4 className="text-sm font-bold text-[#0E1B33]">Publicar vídeo no hub</h4>
                <p className="text-[10px] text-slate-500">Aparece em Vídeos &amp; Entrevistas e como matéria /hub</p>
              </div>
              <button
                type="button"
                onClick={() => setMidiaPublicar(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="rounded-xl overflow-hidden border border-[#EAE6DC] bg-[#0B1526] aspect-video">
                <video src={midiaPublicar.url} className="w-full h-full object-contain" controls playsInline preload="metadata" />
              </div>
              <p className="text-[10px] text-slate-500">
                A capa da publicação será gerada automaticamente a partir de um frame deste vídeo.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Título *</label>
                <input
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className={inputClasse}
                  placeholder="Ex.: Depoimento — Rede Confessional Parceira"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Resumo (opcional)</label>
                <textarea
                  rows={2}
                  value={resumo}
                  onChange={(e) => setResumo(e.target.value)}
                  className={`${inputClasse} resize-none`}
                  placeholder="Texto curto exibido na matéria do vídeo"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Categoria</label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value as (typeof CATEGORIAS_HUB)[number]['value'])}
                    className={inputClasse}
                  >
                    {CATEGORIAS_HUB.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Autor</label>
                  <input
                    value={autorNome}
                    onChange={(e) => setAutorNome(e.target.value)}
                    className={inputClasse}
                  />
                </div>
              </div>

              <p className="text-[10px] text-slate-500 font-mono truncate">{midiaPublicar.url}</p>
            </div>

            <div className="flex justify-end gap-2 px-4 py-3 border-t border-[#EAE6DC] bg-[#FAF9F6]">
              <button
                type="button"
                disabled={publicarMutation.isPending}
                onClick={() => setMidiaPublicar(null)}
                className="px-3 py-2 rounded-xl border text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={publicarMutation.isPending || !titulo.trim()}
                onClick={() => publicarMutation.mutate()}
                className="px-4 py-2 rounded-xl bg-[#C5A059] text-[#0B1526] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 hover:bg-[#D4AF37]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {publicarMutation.isPending ? 'Gerando capa e publicando...' : 'Publicar no hub'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
