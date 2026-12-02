import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, queryKeys } from '../../services/api';
import { ClienteHub } from '../../types';
import { MidiaUploadField } from './MidiaUploadField';

interface ClienteFormulario {
  nomeCliente: string;
  tipoEntidade: string;
  localizacao: string;
  uf: string;
  logoUrl: string;
  publicavel: boolean;
}

function formularioVazio(): ClienteFormulario {
  return {
    nomeCliente: '',
    tipoEntidade: 'publica',
    localizacao: '',
    uf: '',
    logoUrl: '',
    publicavel: false,
  };
}

function mapApiParaForm(c: ClienteHub): ClienteFormulario {
  return {
    nomeCliente: c.nomeCliente,
    tipoEntidade: c.tipoEntidade,
    localizacao: c.localizacao ?? '',
    uf: c.uf ?? '',
    logoUrl: c.logoUrl ?? '',
    publicavel: c.publicavel ?? false,
  };
}

export function ClientesCmsPanel() {
  const queryClient = useQueryClient();
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const [form, setForm] = useState<ClienteFormulario>(formularioVazio());

  const query = useQuery({
    queryKey: queryKeys.adminClientes,
    queryFn: async () => (await adminApi.clientes()).data.data as ClienteHub[],
  });

  const itens = query.data ?? [];

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.adminClientes });
    queryClient.invalidateQueries({ queryKey: queryKeys.clientes });
  };

  const salvarMutation = useMutation({
    mutationFn: async ({ id, dados }: { id: string | null; dados: ClienteFormulario }) => {
      const payload = {
        ...dados,
        localizacao: dados.localizacao.trim() ? dados.localizacao.trim() : null,
        uf: dados.uf.trim() ? dados.uf.trim() : null,
        logoUrl: dados.logoUrl.trim() ? dados.logoUrl.trim() : null,
      };
      if (id) return adminApi.atualizarCliente(id, payload);
      return adminApi.criarCliente(payload);
    },
    onSuccess: (res, vars) => {
      invalidar();
      const salvo = res.data.data as ClienteHub;
      if (!vars.id) setIdSelecionado(salvo.idCliente);
      toast.success('Cliente salvo');
    },
    onError: () => toast.error('Erro ao salvar cliente'),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => adminApi.excluirCliente(id),
    onSuccess: () => {
      invalidar();
      setIdSelecionado(null);
      setForm(formularioVazio());
      toast.success('Cliente excluído');
    },
    onError: () => toast.error('Erro ao excluir'),
  });

  const selecionar = (c: ClienteHub) => {
    setIdSelecionado(c.idCliente);
    setForm(mapApiParaForm(c));
  };

  const salvar = () => {
    if (!form.nomeCliente.trim()) {
      toast.info('Informe o nome do cliente');
      return;
    }
    salvarMutation.mutate({ id: idSelecionado, dados: form });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-4 bg-white border border-[#D8D2C4] rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#0E1B33]">Clientes ({itens.length})</h3>
          <div className="flex gap-1">
            <button type="button" onClick={() => query.refetch()} className="p-1.5 rounded-lg hover:bg-slate-100">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIdSelecionado(null);
                setForm(formularioVazio());
              }}
              className="p-1.5 rounded-lg bg-[#112038] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="space-y-2 max-h-[420px] overflow-y-auto">
          {itens.map((c) => (
            <button
              key={c.idCliente}
              type="button"
              onClick={() => selecionar(c)}
              className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                idSelecionado === c.idCliente
                  ? 'border-[#C5A059] bg-[#FAF8F3]'
                  : 'border-[#EAE6DC] hover:border-[#C5A059]/50'
              }`}
            >
              <span className="font-bold text-[#0E1B33] block">{c.nomeCliente}</span>
              <span className="text-[10px] text-slate-500">
                {c.tipoEntidade} • {c.publicavel ? 'Publicável' : 'Interno'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-8 bg-white border border-[#D8D2C4] rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-[#0E1B33]">{idSelecionado ? 'Editar cliente' : 'Novo cliente'}</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Nome</label>
            <input
              value={form.nomeCliente}
              onChange={(e) => setForm({ ...form, nomeCliente: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500">Tipo entidade</label>
            <select
              value={form.tipoEntidade}
              onChange={(e) => setForm({ ...form, tipoEntidade: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            >
              <option value="publica">Pública</option>
              <option value="privada">Privada</option>
              <option value="consorcio">Consórcio</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500">UF</label>
            <input
              value={form.uf}
              onChange={(e) => setForm({ ...form, uf: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
              maxLength={2}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Localização</label>
            <input
              value={form.localizacao}
              onChange={(e) => setForm({ ...form, localizacao: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <MidiaUploadField
              label="Logo"
              valor={form.logoUrl}
              onChange={(url) => setForm({ ...form, logoUrl: url })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={form.publicavel}
              onChange={(e) => setForm({ ...form, publicavel: e.target.checked })}
            />
            Publicável na página Clientes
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
