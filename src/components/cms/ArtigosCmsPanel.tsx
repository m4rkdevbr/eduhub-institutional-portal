import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Save,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Search,
  RefreshCw,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { adminApi, queryKeys } from '../../services/api';
import { ArtigoHub, ArtigoHubFormulario } from '../../types';
import {
  CATEGORIAS_HUB,
  TIPOS_MIDIA_HUB,
  labelCategoriaHub,
  slugifyTitulo,
} from '../../constants/hubCms';
import { MidiaUploadField } from './MidiaUploadField';
import { EditorRichText } from './EditorRichText';
import { conteudoParaHtml, htmlParaConteudo } from '../../helpers/conteudoArtigo';
import { paraDatetimeLocal, deDatetimeLocal } from '../../helpers/datetimeLocal';
import { capturarFrameVideoComoArquivo, ehVideoArquivoLocalUrl } from '../../helpers/capturaCapaVideo';
import { extrairYoutubeId } from '../../helpers/youtube';

async function enviarCapaGeradaDoVideo(videoUrl: string): Promise<string> {
  const arquivo = await capturarFrameVideoComoArquivo(videoUrl, {
    nomeArquivo: `capa-artigo-${Date.now()}.jpg`,
  });
  const { data } = await adminApi.uploadMidia(arquivo);
  const url = data?.data?.url;
  if (!url || typeof url !== 'string') {
    throw new Error('Falha ao enviar capa gerada do vídeo');
  }
  return url;
}

function capaYoutubeUrl(videoRef: string): string | null {
  const id = extrairYoutubeId(videoRef);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

function formularioVazio(): ArtigoHubFormulario {
  return {
    titulo: '',
    slugUrl: '',
    categoria: 'gestaoEvidencias',
    tempoLeituraMinutos: 5,
    dataPublicacao: new Date().toISOString(),
    autorNome: 'Equipe Acme',
    autorCargo: 'Assessoria Técnica',
    resumoExecutivo: '',
    conteudoFormatado: [''],
    destaqueCitacao: '',
    tagsSeo: [],
    tipoMidia: 'artigo',
    imagemCapaUrl: '',
    fotoAutorUrl: '',
    videoYoutubeId: '',
    publicado: false,
  };
}

function mapApiParaFormulario(a: ArtigoHub): ArtigoHubFormulario {
  return {
    titulo: a.titulo,
    slugUrl: a.slugUrl,
    categoria: a.categoria,
    tempoLeituraMinutos: a.tempoLeituraMinutos ?? 5,
    dataPublicacao: a.dataPublicacao ? new Date(a.dataPublicacao).toISOString() : new Date().toISOString(),
    autorNome: a.autorNome ?? '',
    autorCargo: a.autorCargo ?? '',
    resumoExecutivo: a.resumoExecutivo ?? '',
    conteudoFormatado: a.conteudoFormatado?.length ? a.conteudoFormatado : [''],
    destaqueCitacao: a.destaqueCitacao ?? '',
    tagsSeo: a.tagsSeo ?? [],
    tipoMidia: a.tipoMidia ?? 'artigo',
    imagemCapaUrl: a.imagemCapaUrl ?? '',
    fotoAutorUrl: a.fotoAutorUrl ?? '',
    videoYoutubeId: a.videoYoutubeId ?? '',
    publicado: a.publicado ?? false,
  };
}

function payloadDoFormulario(form: ArtigoHubFormulario, conteudoHtml: string) {
  return {
    ...form,
    conteudoFormatado: htmlParaConteudo(conteudoHtml),
    tagsSeo: form.tagsSeo,
    imagemCapaUrl: form.imagemCapaUrl.trim() ? form.imagemCapaUrl.trim() : null,
    fotoAutorUrl: form.fotoAutorUrl.trim() ? form.fotoAutorUrl.trim() : null,
    videoYoutubeId: form.videoYoutubeId.trim() ? form.videoYoutubeId.trim() : null,
    destaqueCitacao: form.destaqueCitacao.trim() ? form.destaqueCitacao.trim() : null,
    autorCargo: form.autorCargo.trim() ? form.autorCargo.trim() : null,
    dataPublicacao: new Date(form.dataPublicacao).toISOString(),
  };
}

type AcaoSalvar = 'salvar' | 'publicar' | 'despublicar';

function mensagemErroApi(err: unknown): string {
  if (!axios.isAxiosError(err)) return 'Erro ao salvar artigo';
  const data = err.response?.data as
    | { message?: string; error?: string; errors?: { formErrors?: string[]; fieldErrors?: Record<string, string[]> } }
    | undefined;
  if (data?.message && data.message !== 'Erro de validação') return data.message;
  if (data?.error) return data.error;
  const fieldErrors = data?.errors?.fieldErrors;
  if (fieldErrors) {
    const primeiro = Object.values(fieldErrors).flat()[0];
    if (primeiro) return primeiro;
  }
  return 'Erro ao salvar artigo';
}

export function ArtigosCmsPanel() {
  const queryClient = useQueryClient();
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const [modoEdicao, setModoEdicao] = useState(true);
  const [form, setForm] = useState<ArtigoHubFormulario>(formularioVazio());
  const [busca, setBusca] = useState('');
  const [buscaDebounced, setBuscaDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [tagsInput, setTagsInput] = useState('');
  const [conteudoHtml, setConteudoHtml] = useState('<p></p>');
  const [gerandoCapa, setGerandoCapa] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setBuscaDebounced(busca.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [busca]);

  const listagemParams = { page, perPage: 15, busca: buscaDebounced || undefined };

  const query = useQuery({
    queryKey: queryKeys.adminArtigos(listagemParams),
    queryFn: async () => {
      const res = await adminApi.artigos(listagemParams);
      return res.data as { data: ArtigoHub[]; meta: { current_page: number; last_page: number; total: number } };
    },
  });

  const artigos = query.data?.data ?? [];
  const meta = query.data?.meta;

  const invalidarHub = (slug?: string) => {
    queryClient.invalidateQueries({ queryKey: ['adminArtigos'] });
    queryClient.invalidateQueries({ queryKey: ['artigos'] });
    if (slug) {
      queryClient.invalidateQueries({ queryKey: queryKeys.artigo(slug) });
    } else {
      queryClient.invalidateQueries({ queryKey: ['artigo'] });
    }
  };

  const salvarMutation = useMutation({
    mutationFn: async ({
      id,
      dados,
      html,
      acao,
    }: {
      id: string | null;
      dados: ArtigoHubFormulario;
      html: string;
      acao: AcaoSalvar;
    }) => {
      const payload = payloadDoFormulario(dados, html);
      const res = id
        ? await adminApi.atualizarArtigo(id, payload)
        : await adminApi.criarArtigo(payload);
      return { res, acao };
    },
    onSuccess: ({ res, acao }, vars) => {
      const salvo = res.data.data as ArtigoHub;
      invalidarHub(salvo.slugUrl || vars.dados.slugUrl);
      setIdSelecionado(salvo.idArtigo);
      setForm(mapApiParaFormulario(salvo));
      setConteudoHtml(conteudoParaHtml(salvo.conteudoFormatado ?? []));
      setTagsInput((salvo.tagsSeo ?? []).join(', '));
      setModoEdicao(true);
      if (acao === 'publicar') {
        toast.success('Artigo publicado — visível no hub público');
      } else if (acao === 'despublicar') {
        toast.success('Artigo despublicado — removido do hub');
      } else {
        toast.success(vars.id ? 'Alterações salvas' : 'Artigo criado como rascunho');
      }
    },
    onError: (err) => toast.error(mensagemErroApi(err)),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => adminApi.excluirArtigo(id),
    onSuccess: () => {
      invalidarHub(form.slugUrl);
      setIdSelecionado(null);
      setForm(formularioVazio());
      setConteudoHtml('<p></p>');
      setTagsInput('');
      setModoEdicao(true);
      toast.success('Artigo excluído');
    },
    onError: () => toast.error('Erro ao excluir artigo'),
  });

  const carregarArtigo = (artigo: ArtigoHub, editar: boolean) => {
    setIdSelecionado(artigo.idArtigo);
    const mapped = mapApiParaFormulario(artigo);
    setForm(mapped);
    setConteudoHtml(conteudoParaHtml(mapped.conteudoFormatado));
    setTagsInput((artigo.tagsSeo ?? []).join(', '));
    setModoEdicao(editar);
  };

  const novoArtigo = () => {
    setIdSelecionado(null);
    setForm(formularioVazio());
    setConteudoHtml('<p></p>');
    setTagsInput('');
    setModoEdicao(true);
  };

  const aplicarVideoECapa = async (videoUrl: string) => {
    if (!videoUrl) {
      setForm((prev) => ({ ...prev, videoYoutubeId: '' }));
      return;
    }
    if (!ehVideoArquivoLocalUrl(videoUrl)) {
      const ytCapa = capaYoutubeUrl(videoUrl);
      setForm((prev) => ({
        ...prev,
        videoYoutubeId: videoUrl,
        imagemCapaUrl: ytCapa && !prev.imagemCapaUrl.trim() ? ytCapa : prev.imagemCapaUrl,
      }));
      return;
    }
    setGerandoCapa(true);
    try {
      const capaUrl = await enviarCapaGeradaDoVideo(videoUrl);
      setForm((prev) => ({
        ...prev,
        videoYoutubeId: videoUrl,
        imagemCapaUrl: capaUrl,
      }));
      toast.success('Capa gerada a partir do vídeo');
      queryClient.invalidateQueries({ queryKey: queryKeys.adminMidias });
    } catch {
      setForm((prev) => ({ ...prev, videoYoutubeId: videoUrl }));
      toast.error('Vídeo salvo, mas não foi possível gerar a capa automaticamente');
    } finally {
      setGerandoCapa(false);
    }
  };

  const atualizarCampo = <K extends keyof ArtigoHubFormulario>(campo: K, valor: ArtigoHubFormulario[K]) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const validarBasico = (vaiPublicar: boolean, capaUrl: string): boolean => {
    if (!form.titulo.trim() || !form.slugUrl.trim() || !form.resumoExecutivo.trim()) {
      toast.info('Preencha título, slug e resumo');
      return false;
    }
    if (!form.autorNome.trim()) {
      toast.info('Informe o nome do autor');
      return false;
    }
    if (vaiPublicar && !capaUrl.trim()) {
      toast.info('Adicione a foto da publicação (capa) antes de publicar');
      return false;
    }
    return true;
  };

  const executarSalvar = async (acao: AcaoSalvar) => {
    if (!modoEdicao && acao === 'salvar') {
      setModoEdicao(true);
      toast.info('Modo edição ativado — altere os campos e clique em Salvar');
      return;
    }

    let dataPublicacao = form.dataPublicacao;
    let publicado = form.publicado;
    let imagemCapaUrl = form.imagemCapaUrl;

    if (acao === 'publicar') {
      publicado = true;
      const data = new Date(dataPublicacao);
      if (Number.isNaN(data.getTime()) || data.getTime() > Date.now()) {
        dataPublicacao = new Date().toISOString();
        toast.info('Data ajustada para agora para o artigo ficar visível imediatamente');
      }
    } else if (acao === 'despublicar') {
      publicado = false;
    } else if (acao === 'salvar' && publicado) {
      const data = new Date(dataPublicacao);
      if (!Number.isNaN(data.getTime()) && data.getTime() > Date.now()) {
        toast.info(
          'Artigo continua publicado, mas com data futura — só aparece no hub na data agendada. Use Publicar para liberar agora.'
        );
      }
    }

    // Vídeo local: gera/atualiza capa a partir do frame do vídeo
    if (
      (form.tipoMidia === 'video' || form.tipoMidia === 'entrevista') &&
      ehVideoArquivoLocalUrl(form.videoYoutubeId) &&
      (!imagemCapaUrl.trim() || acao === 'publicar')
    ) {
      try {
        setGerandoCapa(true);
        toast.info('Gerando capa a partir do vídeo...');
        imagemCapaUrl = await enviarCapaGeradaDoVideo(form.videoYoutubeId);
        setForm((prev) => ({ ...prev, imagemCapaUrl }));
        queryClient.invalidateQueries({ queryKey: queryKeys.adminMidias });
      } catch {
        if (!imagemCapaUrl.trim()) {
          toast.error('Não foi possível gerar a capa do vídeo');
          setGerandoCapa(false);
          return;
        }
      } finally {
        setGerandoCapa(false);
      }
    }

    // YouTube sem capa → thumbnail oficial
    if (
      (form.tipoMidia === 'video' || form.tipoMidia === 'entrevista') &&
      !imagemCapaUrl.trim() &&
      !ehVideoArquivoLocalUrl(form.videoYoutubeId)
    ) {
      const yt = capaYoutubeUrl(form.videoYoutubeId);
      if (yt) imagemCapaUrl = yt;
    }

    if (!validarBasico(publicado, imagemCapaUrl)) return;

    const dados: ArtigoHubFormulario = {
      ...form,
      imagemCapaUrl,
      dataPublicacao,
      tagsSeo: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      publicado,
    };
    salvarMutation.mutate({ id: idSelecionado, dados, html: conteudoHtml, acao });
  };

  const inputClasse =
    'w-full px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs text-[#0E1B33] focus:outline-none focus:border-[#C5A059] disabled:bg-slate-50 disabled:text-slate-500';
  const desabilitado = !modoEdicao || salvarMutation.isPending || gerandoCapa;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fadeIn">
      <div className="xl:col-span-4 bg-white border border-[#D8D2C4] rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0E1B33]">Artigos do Hub</h3>
          <button
            type="button"
            onClick={novoArtigo}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#112038] text-white text-[10px] font-bold"
          >
            <Plus className="w-3 h-3" /> Novo
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar título ou slug..."
            className="w-full pl-8 pr-3 py-2 border rounded-xl text-xs"
          />
        </div>

        {query.isLoading && <p className="text-xs text-slate-500">Carregando...</p>}
        {query.isError && (
          <button type="button" onClick={() => query.refetch()} className="text-xs text-red-600 flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Tentar novamente
          </button>
        )}

        <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
          {artigos.map((artigo) => (
            <div
              key={artigo.idArtigo}
              className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                idSelecionado === artigo.idArtigo
                  ? 'border-[#C5A059] bg-[#FAF9F6] shadow-sm'
                  : 'border-[#EAE6DC] hover:border-[#C5A059]/50'
              }`}
            >
              <button type="button" onClick={() => carregarArtigo(artigo, false)} className="w-full text-left">
                <div className="flex items-start gap-2">
                  {artigo.imagemCapaUrl ? (
                    <img
                      src={artigo.imagemCapaUrl}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover border border-[#EAE6DC] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-[#F4F1EA] border border-[#EAE6DC] shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-[#0E1B33] line-clamp-2">{artigo.titulo}</span>
                      <span
                        className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          artigo.publicado ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {artigo.publicado ? 'Pub.' : 'Rasc.'}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {labelCategoriaHub(artigo.categoria)} • /hub/{artigo.slugUrl}
                    </p>
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => carregarArtigo(artigo, true)}
                className="mt-2 w-full px-2 py-1.5 rounded-lg border border-[#C5A059]/40 text-[#8C6B23] text-[10px] font-bold inline-flex items-center justify-center gap-1 hover:bg-[#FAF9F6]"
              >
                <Pencil className="w-3 h-3" /> Editar
              </button>
            </div>
          ))}
          {!query.isLoading && artigos.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">Nenhum artigo encontrado</p>
          )}
        </div>

        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAE6DC]">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2 py-1 rounded-lg border text-[10px] font-bold disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="text-[10px] text-slate-500">
              {meta.current_page} / {meta.last_page} ({meta.total} artigos)
            </span>
            <button
              type="button"
              disabled={page >= meta.last_page}
              onClick={() => setPage((p) => p + 1)}
              className="px-2 py-1 rounded-lg border text-[10px] font-bold disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        )}
      </div>

      <div className="xl:col-span-8 bg-white border border-[#D8D2C4] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DC] pb-4">
          <div>
            <h3 className="text-base font-bold text-[#0E1B33]">
              {!idSelecionado ? 'Novo artigo' : modoEdicao ? 'Editar artigo' : 'Visualizar artigo'}
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {form.publicado
                ? 'Status: publicado no hub (publicado=true e data ≤ agora)'
                : 'Status: rascunho — não aparece no site até Publicar'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.slugUrl && (
              <a
                href={`/hub/${form.slugUrl}?preview=1`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 text-[#0E1B33]"
              >
                <ExternalLink className="w-3 h-3" /> Preview
              </a>
            )}
            {idSelecionado && !modoEdicao && (
              <button
                type="button"
                onClick={() => setModoEdicao(true)}
                className="px-3 py-1.5 rounded-lg border border-[#C5A059] text-[#8C6B23] text-[10px] font-bold inline-flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" /> Editar
              </button>
            )}
            <button
              type="button"
              onClick={() => executarSalvar('salvar')}
              disabled={salvarMutation.isPending || (!modoEdicao && !idSelecionado)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-[10px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
            >
              <Save className="w-3 h-3" /> Salvar
            </button>
            <button
              type="button"
              onClick={() => {
                if (!modoEdicao) setModoEdicao(true);
                executarSalvar('publicar');
              }}
              disabled={salvarMutation.isPending}
              className="px-3 py-1.5 rounded-lg bg-[#112038] text-white text-[10px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
            >
              <Eye className="w-3 h-3" /> Publicar
            </button>
            {idSelecionado && form.publicado && (
              <button
                type="button"
                onClick={() => executarSalvar('despublicar')}
                disabled={salvarMutation.isPending}
                className="px-3 py-1.5 rounded-lg border border-amber-300 text-amber-800 text-[10px] font-bold inline-flex items-center gap-1"
              >
                <EyeOff className="w-3 h-3" /> Despublicar
              </button>
            )}
            {idSelecionado && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Excluir este artigo permanentemente?')) {
                    excluirMutation.mutate(idSelecionado);
                  }
                }}
                disabled={excluirMutation.isPending}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-[10px] font-bold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Excluir
              </button>
            )}
          </div>
        </div>

        <fieldset disabled={desabilitado} className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Título *</label>
            <input
              value={form.titulo}
              onChange={(e) => {
                const titulo = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  titulo,
                  slugUrl: idSelecionado ? prev.slugUrl : slugifyTitulo(titulo),
                }));
              }}
              className={inputClasse}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Slug URL *</label>
            <div className="flex gap-2">
              <input
                value={form.slugUrl}
                onChange={(e) => atualizarCampo('slugUrl', slugifyTitulo(e.target.value))}
                className={inputClasse}
              />
              <button
                type="button"
                onClick={() => atualizarCampo('slugUrl', slugifyTitulo(form.titulo))}
                className="px-2 py-1 rounded-lg border text-[10px] font-bold shrink-0"
              >
                Gerar
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Data de publicação</label>
            <input
              type="datetime-local"
              value={paraDatetimeLocal(form.dataPublicacao)}
              onChange={(e) => atualizarCampo('dataPublicacao', deDatetimeLocal(e.target.value))}
              className={inputClasse}
            />
            <p className="text-[9px] text-slate-400 mt-0.5">
              Só fica visível no site se publicado e com data ≤ agora
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Categoria *</label>
            <select
              value={form.categoria}
              onChange={(e) => atualizarCampo('categoria', e.target.value as ArtigoHubFormulario['categoria'])}
              className={inputClasse}
            >
              {CATEGORIAS_HUB.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de mídia</label>
            <select
              value={form.tipoMidia}
              onChange={(e) => {
                const tipo = e.target.value as ArtigoHubFormulario['tipoMidia'];
                setForm((prev) => ({
                  ...prev,
                  tipoMidia: tipo,
                  // Limpa vídeo se o tipo não for vídeo/entrevista
                  videoYoutubeId:
                    tipo === 'video' || tipo === 'entrevista' ? prev.videoYoutubeId : '',
                }));
              }}
              className={inputClasse}
            >
              {TIPOS_MIDIA_HUB.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tempo de leitura (min)</label>
            <input
              type="number"
              min={1}
              value={form.tempoLeituraMinutos}
              onChange={(e) => atualizarCampo('tempoLeituraMinutos', Number(e.target.value) || 5)}
              className={inputClasse}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Autor *</label>
            <input value={form.autorNome} onChange={(e) => atualizarCampo('autorNome', e.target.value)} className={inputClasse} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Cargo do autor</label>
            <input value={form.autorCargo} onChange={(e) => atualizarCampo('autorCargo', e.target.value)} className={inputClasse} />
          </div>

          <div className="md:col-span-2 rounded-xl border border-[#EAE6DC] bg-[#FAF9F6] p-3 space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
              Imagens do artigo (campos independentes) — use Alterar / Excluir foto
            </p>
            <MidiaUploadField
              campoId={`capa-${idSelecionado ?? 'novo'}`}
              label="Foto da publicação / capa *"
              dica={
                form.tipoMidia === 'video' || form.tipoMidia === 'entrevista'
                  ? 'Para vídeo: a capa é gerada automaticamente de um frame do arquivo. Você ainda pode trocar manualmente.'
                  : 'Usada no grid do hub, sidebar e topo da página do artigo. Não altera a foto do autor.'
              }
              valor={form.imagemCapaUrl}
              onChange={(url) => atualizarCampo('imagemCapaUrl', url)}
            />
            {gerandoCapa && (
              <p className="text-[10px] text-[#8C6B23] font-semibold">Gerando capa a partir do vídeo...</p>
            )}
            <MidiaUploadField
              campoId={`autor-${idSelecionado ?? 'novo'}`}
              label="Foto do autor"
              dica="Miniatura circular ao lado do nome do autor. Independente da capa."
              valor={form.fotoAutorUrl}
              onChange={(url) => atualizarCampo('fotoAutorUrl', url)}
            />
          </div>

          {(form.tipoMidia === 'video' || form.tipoMidia === 'entrevista') && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ID YouTube</label>
                <input
                  value={form.videoYoutubeId.startsWith('/midias') ? '' : form.videoYoutubeId}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    void aplicarVideoECapa(v);
                  }}
                  placeholder="dQw4w9WgXcQ"
                  className={inputClasse}
                  disabled={desabilitado}
                />
              </div>
              <div>
                <MidiaUploadField
                  campoId={`video-${idSelecionado ?? 'novo'}`}
                  label="Vídeo arquivo (alternativa)"
                  valor={form.videoYoutubeId.startsWith('/midias') ? form.videoYoutubeId : ''}
                  onChange={(url) => {
                    void aplicarVideoECapa(url);
                  }}
                  aceitarVideo
                  dica="Ao enviar o vídeo, a capa da publicação é gerada automaticamente a partir de um frame"
                />
              </div>
            </>
          )}

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resumo executivo *</label>
            <textarea
              rows={3}
              value={form.resumoExecutivo}
              onChange={(e) => atualizarCampo('resumoExecutivo', e.target.value)}
              className={`${inputClasse} resize-none`}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Conteúdo (editor rico)</label>
            <EditorRichText valor={conteudoHtml} onChange={setConteudoHtml} desabilitado={desabilitado} />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Citação em destaque</label>
            <textarea
              rows={2}
              value={form.destaqueCitacao}
              onChange={(e) => atualizarCampo('destaqueCitacao', e.target.value)}
              className={`${inputClasse} resize-none italic`}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tags SEO (separadas por vírgula)</label>
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Saeb, Inclusão, LGPD"
              className={inputClasse}
            />
          </div>
        </fieldset>

        {modoEdicao && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EAE6DC]">
            <button
              type="button"
              onClick={() => executarSalvar('salvar')}
              disabled={salvarMutation.isPending}
              className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" /> Salvar alterações
            </button>
            <button
              type="button"
              onClick={() => executarSalvar('publicar')}
              disabled={salvarMutation.isPending}
              className="px-4 py-2 rounded-xl bg-[#112038] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Eye className="w-3.5 h-3.5" /> Publicar no hub
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
