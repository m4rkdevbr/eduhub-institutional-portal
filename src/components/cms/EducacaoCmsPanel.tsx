import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, queryKeys } from '../../services/api';
import { PrioridadeEducacao } from '../../types';
import { MidiaUploadField } from './MidiaUploadField';

const ICONES = ['ShieldCheck', 'TrendingUp', 'Users', 'BarChart3', 'FileCheck2', 'Layers'];

interface PrioridadeForm {
  numeroOrdem: number;
  titulo: string;
  subtitulo: string;
  desafioGestaoPublica: string;
  solucaoProposta: string;
  indicadoresTexto: string;
  normaLegalReferencia: string;
  tagDestaque: string;
  iconeNome: string;
  imagemIlustrativaUrl: string;
  ativo: boolean;
}

function formularioVazio(): PrioridadeForm {
  return {
    numeroOrdem: 1,
    titulo: '',
    subtitulo: '',
    desafioGestaoPublica: '',
    solucaoProposta: '',
    indicadoresTexto: '',
    normaLegalReferencia: '',
    tagDestaque: '',
    iconeNome: 'ShieldCheck',
    imagemIlustrativaUrl: '',
    ativo: true,
  };
}

function mapApiParaForm(p: PrioridadeEducacao & { ativo?: boolean }): PrioridadeForm {
  return {
    numeroOrdem: p.numeroOrdem,
    titulo: p.titulo,
    subtitulo: p.subtitulo ?? '',
    desafioGestaoPublica: p.desafioGestaoPublica ?? '',
    solucaoProposta: p.solucaoProposta ?? '',
    indicadoresTexto: (p.indicadoresImpacto ?? []).join('\n'),
    normaLegalReferencia: p.normaLegalReferencia ?? '',
    tagDestaque: p.tagDestaque ?? '',
    iconeNome: p.iconeNome ?? 'Layers',
    imagemIlustrativaUrl: p.imagemIlustrativaUrl ?? '',
    ativo: p.ativo ?? true,
  };
}

function payloadDoForm(form: PrioridadeForm) {
  const opcional = (v: string) => (v.trim() ? v.trim() : null);
  return {
    numeroOrdem: form.numeroOrdem,
    titulo: form.titulo.trim(),
    subtitulo: opcional(form.subtitulo),
    desafioGestaoPublica: opcional(form.desafioGestaoPublica),
    solucaoProposta: opcional(form.solucaoProposta),
    indicadoresImpacto: form.indicadoresTexto
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
    normaLegalReferencia: opcional(form.normaLegalReferencia),
    tagDestaque: opcional(form.tagDestaque),
    iconeNome: form.iconeNome || null,
    imagemIlustrativaUrl: opcional(form.imagemIlustrativaUrl),
    ativo: form.ativo,
  };
}

export function EducacaoCmsPanel() {
  const queryClient = useQueryClient();
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const [form, setForm] = useState<PrioridadeForm>(formularioVazio());

  const query = useQuery({
    queryKey: queryKeys.adminEducacao,
    queryFn: async () => (await adminApi.educacao()).data.data as (PrioridadeEducacao & { ativo?: boolean })[],
  });

  const itens = query.data ?? [];

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.adminEducacao });
    queryClient.invalidateQueries({ queryKey: queryKeys.educacao });
  };

  const salvarMutation = useMutation({
    mutationFn: async ({ id, dados }: { id: string | null; dados: PrioridadeForm }) => {
      const payload = payloadDoForm(dados);
      if (id) return adminApi.atualizarPrioridadeEducacao(id, payload);
      return adminApi.criarPrioridadeEducacao(payload);
    },
    onSuccess: (res, vars) => {
      invalidar();
      const salvo = res.data.data as PrioridadeEducacao;
      if (!vars.id) setIdSelecionado(salvo.idPrioridade);
      toast.success('Prioridade salva');
    },
    onError: () => toast.error('Erro ao salvar prioridade'),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => adminApi.excluirPrioridadeEducacao(id),
    onSuccess: () => {
      invalidar();
      setIdSelecionado(null);
      setForm(formularioVazio());
      toast.success('Prioridade excluída');
    },
    onError: () => toast.error('Erro ao excluir'),
  });

  const selecionar = (p: PrioridadeEducacao & { ativo?: boolean }) => {
    setIdSelecionado(p.idPrioridade);
    setForm(mapApiParaForm(p));
  };

  const novo = () => {
    setIdSelecionado(null);
    setForm({ ...formularioVazio(), numeroOrdem: itens.length + 1 });
  };

  const atualizar = <K extends keyof PrioridadeForm>(campo: K, valor: PrioridadeForm[K]) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const salvar = () => {
    if (!form.titulo.trim()) {
      toast.info('Informe o título');
      return;
    }
    salvarMutation.mutate({ id: idSelecionado, dados: form });
  };

  const inputClasse = 'w-full px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs focus:outline-none focus:border-[#C5A059]';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-4 bg-white border border-[#D8D2C4] rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#0E1B33]">Matriz Educação 360° ({itens.length})</h3>
          <div className="flex gap-1">
            <button type="button" onClick={() => query.refetch()} className="p-1.5 rounded-lg hover:bg-slate-100">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={novo} className="p-1.5 rounded-lg bg-[#112038] text-white">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="space-y-2 max-h-[420px] overflow-y-auto">
          {itens.map((p) => (
            <button
              key={p.idPrioridade}
              type="button"
              onClick={() => selecionar(p)}
              className={`w-full text-left p-3 rounded-xl border text-xs ${
                idSelecionado === p.idPrioridade ? 'border-[#C5A059] bg-[#FAF9F6]' : 'border-[#EAE6DC]'
              }`}
            >
              <span className="font-bold text-[#8C6B23] mr-1">#{p.numeroOrdem}</span>
              <span className="font-bold text-[#0E1B33]">{p.titulo}</span>
              {p.tagDestaque && <p className="text-[10px] text-slate-500 mt-0.5">{p.tagDestaque}</p>}
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-8 bg-white border border-[#D8D2C4] rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-2 justify-end border-b border-[#EAE6DC] pb-3">
          <button type="button" onClick={salvar} disabled={salvarMutation.isPending} className="px-3 py-1.5 rounded-lg bg-[#112038] text-white text-[10px] font-bold inline-flex items-center gap-1">
            <Save className="w-3 h-3" /> Salvar
          </button>
          {idSelecionado && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Excluir esta prioridade?')) excluirMutation.mutate(idSelecionado);
              }}
              className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-[10px] font-bold inline-flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Excluir
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Ordem *</label>
            <input type="number" min={1} value={form.numeroOrdem} onChange={(e) => atualizar('numeroOrdem', Number(e.target.value) || 1)} className={inputClasse} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Ícone (Lucide)</label>
            <select value={form.iconeNome} onChange={(e) => atualizar('iconeNome', e.target.value)} className={inputClasse}>
              {ICONES.map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Título *</label>
            <input value={form.titulo} onChange={(e) => atualizar('titulo', e.target.value)} className={inputClasse} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Subtítulo</label>
            <input value={form.subtitulo} onChange={(e) => atualizar('subtitulo', e.target.value)} className={inputClasse} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Tag destaque</label>
            <input value={form.tagDestaque} onChange={(e) => atualizar('tagDestaque', e.target.value)} className={inputClasse} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Desafio da gestão pública</label>
            <textarea rows={3} value={form.desafioGestaoPublica} onChange={(e) => atualizar('desafioGestaoPublica', e.target.value)} className={`${inputClasse} resize-none`} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Solução Acme</label>
            <textarea rows={3} value={form.solucaoProposta} onChange={(e) => atualizar('solucaoProposta', e.target.value)} className={`${inputClasse} resize-none`} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Indicadores de impacto (um por linha)</label>
            <textarea rows={4} value={form.indicadoresTexto} onChange={(e) => atualizar('indicadoresTexto', e.target.value)} className={`${inputClasse} resize-none font-mono text-[11px]`} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Norma legal de referência</label>
            <input value={form.normaLegalReferencia} onChange={(e) => atualizar('normaLegalReferencia', e.target.value)} className={inputClasse} />
          </div>
          <div className="md:col-span-2">
            <MidiaUploadField label="Imagem ilustrativa" valor={form.imagemIlustrativaUrl} onChange={(url) => atualizar('imagemIlustrativaUrl', url)} />
          </div>
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.ativo} onChange={(e) => atualizar('ativo', e.target.checked)} className="rounded" />
              Exibir no site público
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
