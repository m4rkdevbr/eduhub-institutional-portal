import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, queryKeys } from '../../services/api';
import { ParceiroHub } from '../../types';
import { MidiaUploadField } from './MidiaUploadField';

interface ParceiroFormulario {
  nomeParceiro: string;
  descricaoCurta: string;
  logoUrl: string;
  siteUrl: string;
  ordemExibicao: number;
  ativo: boolean;
}

function formularioVazio(): ParceiroFormulario {
  return {
    nomeParceiro: '',
    descricaoCurta: '',
    logoUrl: '',
    siteUrl: '',
    ordemExibicao: 0,
    ativo: true,
  };
}

function mapApiParaForm(p: ParceiroHub): ParceiroFormulario {
  return {
    nomeParceiro: p.nomeParceiro,
    descricaoCurta: p.descricaoCurta ?? '',
    logoUrl: p.logoUrl ?? '',
    siteUrl: p.siteUrl ?? '',
    ordemExibicao: p.ordemExibicao ?? 0,
    ativo: p.ativo ?? true,
  };
}

export function ParceirosCmsPanel() {
  const queryClient = useQueryClient();
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const [form, setForm] = useState<ParceiroFormulario>(formularioVazio());

  const query = useQuery({
    queryKey: queryKeys.adminParceiros,
    queryFn: async () => (await adminApi.parceiros()).data.data as ParceiroHub[],
  });

  const itens = query.data ?? [];

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.adminParceiros });
    queryClient.invalidateQueries({ queryKey: queryKeys.parceiros });
  };

  const salvarMutation = useMutation({
    mutationFn: async ({ id, dados }: { id: string | null; dados: ParceiroFormulario }) => {
      const payload = {
        ...dados,
        descricaoCurta: dados.descricaoCurta.trim() ? dados.descricaoCurta.trim() : null,
        logoUrl: dados.logoUrl.trim() ? dados.logoUrl.trim() : null,
        siteUrl: dados.siteUrl.trim() ? dados.siteUrl.trim() : null,
      };
      if (id) return adminApi.atualizarParceiro(id, payload);
      return adminApi.criarParceiro(payload);
    },
    onSuccess: (res, vars) => {
      invalidar();
      const salvo = res.data.data as ParceiroHub;
      if (!vars.id) setIdSelecionado(salvo.idParceiro);
      toast.success('Parceiro salvo');
    },
    onError: () => toast.error('Erro ao salvar parceiro'),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => adminApi.excluirParceiro(id),
    onSuccess: () => {
      invalidar();
      setIdSelecionado(null);
      setForm(formularioVazio());
      toast.success('Parceiro excluído');
    },
    onError: () => toast.error('Erro ao excluir'),
  });

  const selecionar = (p: ParceiroHub) => {
    setIdSelecionado(p.idParceiro);
    setForm(mapApiParaForm(p));
  };

  const novo = () => {
    setIdSelecionado(null);
    setForm(formularioVazio());
  };

  const salvar = () => {
    if (!form.nomeParceiro.trim()) {
      toast.info('Informe o nome do parceiro');
      return;
    }
    salvarMutation.mutate({ id: idSelecionado, dados: form });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-4 bg-white border border-[#D8D2C4] rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#0E1B33]">Parceiros ({itens.length})</h3>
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
              key={p.idParceiro}
              type="button"
              onClick={() => selecionar(p)}
              className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                idSelecionado === p.idParceiro
                  ? 'border-[#C5A059] bg-[#FAF8F3]'
                  : 'border-[#EAE6DC] hover:border-[#C5A059]/50'
              }`}
            >
              <span className="font-bold text-[#0E1B33] block">{p.nomeParceiro}</span>
              <span className="text-[10px] text-slate-500">{p.ativo ? 'Ativo' : 'Inativo'} • ordem {p.ordemExibicao}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-8 bg-white border border-[#D8D2C4] rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-[#0E1B33]">{idSelecionado ? 'Editar parceiro' : 'Novo parceiro'}</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Nome</label>
            <input
              value={form.nomeParceiro}
              onChange={(e) => setForm({ ...form, nomeParceiro: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Descrição curta</label>
            <textarea
              value={form.descricaoCurta}
              onChange={(e) => setForm({ ...form, descricaoCurta: e.target.value })}
              rows={2}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500">Site URL</label>
            <input
              value={form.siteUrl}
              onChange={(e) => setForm({ ...form, siteUrl: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
              placeholder="https://"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500">Ordem</label>
            <input
              type="number"
              value={form.ordemExibicao}
              onChange={(e) => setForm({ ...form, ordemExibicao: Number(e.target.value) })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <MidiaUploadField
              label="Logo do parceiro"
              valor={form.logoUrl}
              onChange={(url) => setForm({ ...form, logoUrl: url })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
            />
            Exibir na página Parceiros
          </label>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t">
          <button type="button" onClick={salvar} disabled={salvarMutation.isPending} className="px-4 py-2 rounded-xl bg-[#112038] text-white text-xs font-bold inline-flex items-center gap-1">
            <Save className="w-3.5 h-3.5" /> Salvar
          </button>
          {idSelecionado && (
            <button
              type="button"
              onClick={() => excluirMutation.mutate(idSelecionado)}
              className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-bold inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Excluir
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
