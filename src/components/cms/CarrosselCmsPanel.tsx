import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, queryKeys } from '../../services/api';
import { ArtigoHub, CarrosselDestaqueHub } from '../../types';
import { TIPOS_CARROSSEL } from '../../constants/hubCms';
import { MidiaUploadField } from './MidiaUploadField';

import { paraDatetimeLocal, deDatetimeLocal } from '../../helpers/datetimeLocal';

interface CarrosselFormulario {
  tipoItem: CarrosselDestaqueHub['tipoItem'];
  idReferencia: string;
  tituloExibicao: string;
  subtitulo: string;
  imagemUrl: string;
  linkUrl: string;
  ordem: number;
  ativo: boolean;
  dataInicio: string;
  dataFim: string;
}

function formularioVazio(): CarrosselFormulario {
  return {
    tipoItem: 'noticia',
    idReferencia: '',
    tituloExibicao: '',
    subtitulo: '',
    imagemUrl: '',
    linkUrl: '',
    ordem: 0,
    ativo: true,
    dataInicio: '',
    dataFim: '',
  };
}

function mapApiParaForm(c: CarrosselDestaqueHub): CarrosselFormulario {
  return {
    tipoItem: c.tipoItem,
    idReferencia: c.idReferencia ?? '',
    tituloExibicao: c.tituloExibicao,
    subtitulo: c.subtitulo ?? '',
    imagemUrl: c.imagemUrl ?? '',
    linkUrl: c.linkUrl ?? '',
    ordem: c.ordem ?? 0,
    ativo: c.ativo ?? true,
    dataInicio: c.dataInicio ? paraDatetimeLocal(c.dataInicio) : '',
    dataFim: c.dataFim ? paraDatetimeLocal(c.dataFim) : '',
  };
}

function payloadForm(form: CarrosselFormulario) {
  return {
    tipoItem: form.tipoItem,
    idReferencia: form.idReferencia || null,
    tituloExibicao: form.tituloExibicao,
    subtitulo: form.subtitulo || null,
    imagemUrl: form.imagemUrl.trim() ? form.imagemUrl.trim() : null,
    linkUrl: form.linkUrl || null,
    ordem: form.ordem,
    ativo: form.ativo,
    dataInicio: form.dataInicio ? deDatetimeLocal(form.dataInicio) : null,
    dataFim: form.dataFim ? deDatetimeLocal(form.dataFim) : null,
  };
}

export function CarrosselCmsPanel() {
  const queryClient = useQueryClient();
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const [form, setForm] = useState<CarrosselFormulario>(formularioVazio());

  const query = useQuery({
    queryKey: queryKeys.adminCarrossel,
    queryFn: async () => (await adminApi.carrossel()).data.data as CarrosselDestaqueHub[],
  });

  const artigosQuery = useQuery({
    queryKey: queryKeys.adminArtigos({ perPage: 50 }),
    queryFn: async () => (await adminApi.artigos({ perPage: 50 })).data.data as ArtigoHub[],
  });

  const itens = query.data ?? [];
  const artigos = artigosQuery.data ?? [];

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.adminCarrossel });
    queryClient.invalidateQueries({ queryKey: queryKeys.carrossel });
  };

  const salvarMutation = useMutation({
    mutationFn: async ({ id, dados }: { id: string | null; dados: CarrosselFormulario }) => {
      const payload = payloadForm(dados);
      if (id) return adminApi.atualizarCarrossel(id, payload);
      return adminApi.criarCarrossel(payload);
    },
    onSuccess: (res, vars) => {
      invalidar();
      const criado = res.data.data as CarrosselDestaqueHub;
      if (!vars.id) setIdSelecionado(criado.idDestaque);
      toast.success(vars.id ? 'Slide atualizado' : 'Slide criado');
    },
    onError: () => toast.error('Erro ao salvar carrossel'),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => adminApi.excluirCarrossel(id),
    onSuccess: () => {
      invalidar();
      setIdSelecionado(null);
      setForm(formularioVazio());
      toast.success('Slide excluído');
    },
    onError: () => toast.error('Erro ao excluir slide'),
  });

  const inputClasse = 'w-full px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs focus:outline-none focus:border-[#C5A059]';

  const preencherDeArtigo = (idArtigo: string) => {
    const artigo = artigos.find((a) => a.idArtigo === idArtigo);
    if (!artigo) return;
    setForm((prev) => ({
      ...prev,
      idReferencia: artigo.idArtigo,
      tituloExibicao: artigo.titulo,
      subtitulo: artigo.resumoExecutivo.slice(0, 120),
      imagemUrl: artigo.imagemCapaUrl ?? prev.imagemUrl,
      linkUrl:
        artigo.tipoMidia === 'video' && artigo.videoYoutubeId
          ? artigo.videoYoutubeId.startsWith('http') || artigo.videoYoutubeId.startsWith('/')
            ? artigo.videoYoutubeId
            : `https://www.youtube.com/watch?v=${artigo.videoYoutubeId}`
          : `/hub/${artigo.slugUrl}`,
      tipoItem: artigo.tipoMidia === 'video' ? 'video' : 'artigo',
    }));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fadeIn">
      <div className="xl:col-span-4 bg-white border border-[#D8D2C4] rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0E1B33]">Carrossel Hero</h3>
          <button
            type="button"
            onClick={() => { setIdSelecionado(null); setForm(formularioVazio()); }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#112038] text-white text-[10px] font-bold"
          >
            <Plus className="w-3 h-3" /> Novo slide
          </button>
        </div>

        {query.isLoading && <p className="text-xs text-slate-500">Carregando...</p>}
        {query.isError && (
          <button type="button" onClick={() => query.refetch()} className="text-xs text-red-600 flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Tentar novamente
          </button>
        )}

        <div className="space-y-2 max-h-[520px] overflow-y-auto">
          {itens.map((item) => (
            <button
              key={item.idDestaque}
              type="button"
              onClick={() => { setIdSelecionado(item.idDestaque); setForm(mapApiParaForm(item)); }}
              className={`w-full text-left p-3 rounded-xl border text-xs ${
                idSelecionado === item.idDestaque ? 'border-[#C5A059] bg-[#FAF9F6]' : 'border-[#EAE6DC]'
              }`}
            >
              <span className="font-bold text-[#0E1B33] line-clamp-2">{item.tituloExibicao}</span>
              <p className="text-[10px] text-slate-500 mt-1">
                {item.tipoItem} • ordem {item.ordem} • {item.ativo ? 'ativo' : 'inativo'}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-8 bg-white border border-[#D8D2C4] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-2 justify-end border-b border-[#EAE6DC] pb-4">
          <button
            type="button"
            onClick={() => {
              if (!form.tituloExibicao.trim()) { toast.info('Informe o título'); return; }
              salvarMutation.mutate({ id: idSelecionado, dados: form });
            }}
            disabled={salvarMutation.isPending}
            className="px-3 py-1.5 rounded-lg bg-[#112038] text-white text-[10px] font-bold inline-flex items-center gap-1"
          >
            <Save className="w-3 h-3" /> Salvar slide
          </button>
          {idSelecionado && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Excluir slide?')) excluirMutation.mutate(idSelecionado);
              }}
              className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-[10px] font-bold inline-flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Excluir
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Tipo do item</label>
            <select
              value={form.tipoItem}
              onChange={(e) => setForm({ ...form, tipoItem: e.target.value as CarrosselFormulario['tipoItem'] })}
              className={inputClasse}
            >
              {TIPOS_CARROSSEL.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Ordem de exibição</label>
            <input
              type="number"
              value={form.ordem}
              onChange={(e) => setForm({ ...form, ordem: Number(e.target.value) || 0 })}
              className={inputClasse}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Vincular a artigo existente</label>
            <select
              value={form.idReferencia}
              onChange={(e) => {
                const val = e.target.value;
                setForm({ ...form, idReferencia: val });
                if (val) preencherDeArtigo(val);
              }}
              className={inputClasse}
            >
              <option value="">— Nenhum —</option>
              {artigos.map((a) => (
                <option key={a.idArtigo} value={a.idArtigo}>{a.titulo}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Título de exibição *</label>
            <input
              value={form.tituloExibicao}
              onChange={(e) => setForm({ ...form, tituloExibicao: e.target.value })}
              className={inputClasse}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Subtítulo</label>
            <textarea
              rows={2}
              value={form.subtitulo}
              onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
              className={`${inputClasse} resize-none`}
            />
          </div>

          <div className="md:col-span-2">
            <MidiaUploadField
              campoId={`carrossel-${idSelecionado ?? 'novo'}`}
              label="Imagem do slide"
              valor={form.imagemUrl}
              onChange={(url) => setForm({ ...form, imagemUrl: url })}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Link (URL ou /hub/slug)</label>
            <input
              value={form.linkUrl}
              onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
              placeholder="https://youtube.com/... ou /hub/meu-artigo"
              className={inputClasse}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Início (agendamento)</label>
            <input
              type="datetime-local"
              value={form.dataInicio}
              onChange={(e) => setForm({ ...form, dataInicio: e.target.value })}
              className={inputClasse}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Fim (agendamento)</label>
            <input
              type="datetime-local"
              value={form.dataFim}
              onChange={(e) => setForm({ ...form, dataFim: e.target.value })}
              className={inputClasse}
            />
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <input
              id="carrosselAtivo"
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
              className="rounded"
            />
            <label htmlFor="carrosselAtivo" className="text-xs font-semibold text-slate-700">Slide ativo no hub</label>
          </div>
        </div>
      </div>
    </div>
  );
}
