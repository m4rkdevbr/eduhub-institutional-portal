import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, queryKeys } from '../../services/api';
import { CasoSucesso, ClienteHub } from '../../types';
import { MidiaUploadField } from './MidiaUploadField';

interface CaseFormulario {
  idCliente: string;
  clienteNome: string;
  tipoEntidade: string;
  localizacao: string;
  anoInicio: string;
  escopoGeral: string;
  destaqueMetrico: string;
  descricaoContida: string;
  modalidadeContratacao: string;
  statusAta: string;
  imagemCapaUrl: string;
  publicavel: boolean;
}

function formularioVazio(): CaseFormulario {
  return {
    idCliente: '',
    clienteNome: '',
    tipoEntidade: 'publica',
    localizacao: '',
    anoInicio: new Date().getFullYear().toString(),
    escopoGeral: '',
    destaqueMetrico: '',
    descricaoContida: '',
    modalidadeContratacao: '',
    statusAta: 'vigente',
    imagemCapaUrl: '',
    publicavel: false,
  };
}

function mapApiParaForm(c: CasoSucesso & { idCliente?: string | null; publicavel?: boolean }): CaseFormulario {
  return {
    idCliente: c.idCliente ?? '',
    clienteNome: c.clienteNome,
    tipoEntidade: c.tipoEntidade,
    localizacao: c.localizacao ?? '',
    anoInicio: c.anoInicio ?? '',
    escopoGeral: c.escopoGeral,
    destaqueMetrico: c.destaqueMetrico ?? '',
    descricaoContida: c.descricaoContida ?? '',
    modalidadeContratacao: c.modalidadeContratacao ?? '',
    statusAta: c.statusAta ?? 'vigente',
    imagemCapaUrl: c.imagemCapaUrl ?? '',
    publicavel: c.publicavel ?? false,
  };
}

export function CasesCmsPanel() {
  const queryClient = useQueryClient();
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const [form, setForm] = useState<CaseFormulario>(formularioVazio());

  const query = useQuery({
    queryKey: queryKeys.adminCases,
    queryFn: async () => (await adminApi.cases()).data.data as (CasoSucesso & { idCliente?: string; publicavel?: boolean })[],
  });

  const clientesQuery = useQuery({
    queryKey: queryKeys.adminClientes,
    queryFn: async () => (await adminApi.clientes()).data.data as ClienteHub[],
  });

  const itens = query.data ?? [];
  const clientes = clientesQuery.data ?? [];

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.adminCases });
    queryClient.invalidateQueries({ queryKey: queryKeys.cases });
  };

  const salvarMutation = useMutation({
    mutationFn: async ({ id, dados }: { id: string | null; dados: CaseFormulario }) => {
      const payload = {
        ...dados,
        idCliente: dados.idCliente.trim() ? dados.idCliente.trim() : null,
        localizacao: dados.localizacao.trim() ? dados.localizacao.trim() : null,
        anoInicio: dados.anoInicio.trim() ? dados.anoInicio.trim() : null,
        destaqueMetrico: dados.destaqueMetrico.trim() ? dados.destaqueMetrico.trim() : null,
        descricaoContida: dados.descricaoContida.trim() ? dados.descricaoContida.trim() : null,
        modalidadeContratacao: dados.modalidadeContratacao.trim() ? dados.modalidadeContratacao.trim() : null,
        imagemCapaUrl: dados.imagemCapaUrl.trim() ? dados.imagemCapaUrl.trim() : null,
      };
      if (id) return adminApi.atualizarCase(id, payload);
      return adminApi.criarCase(payload);
    },
    onSuccess: (res, vars) => {
      invalidar();
      const salvo = res.data.data as CasoSucesso;
      if (!vars.id) setIdSelecionado(salvo.idCaso);
      toast.success('Case salvo');
    },
    onError: () => toast.error('Erro ao salvar case'),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => adminApi.excluirCase(id),
    onSuccess: () => {
      invalidar();
      setIdSelecionado(null);
      setForm(formularioVazio());
      toast.success('Case excluído');
    },
    onError: () => toast.error('Erro ao excluir'),
  });

  const selecionar = (c: CasoSucesso & { idCliente?: string; publicavel?: boolean }) => {
    setIdSelecionado(c.idCaso);
    setForm(mapApiParaForm(c));
  };

  const salvar = () => {
    if (!form.clienteNome.trim() || !form.escopoGeral.trim()) {
      toast.info('Preencha cliente e escopo');
      return;
    }
    salvarMutation.mutate({ id: idSelecionado, dados: form });
  };

  const vincularCliente = (idCliente: string) => {
    if (!idCliente) {
      setForm((f) => ({ ...f, idCliente: '' }));
      return;
    }
    const cliente = clientes.find((c) => c.idCliente === idCliente);
    if (!cliente) return;
    setForm((f) => ({
      ...f,
      idCliente,
      clienteNome: cliente.nomeCliente,
      tipoEntidade: cliente.tipoEntidade,
      localizacao: cliente.localizacao ?? f.localizacao,
    }));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-4 bg-white border border-[#D8D2C4] rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#0E1B33]">Cases ({itens.length})</h3>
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
              key={c.idCaso}
              type="button"
              onClick={() => selecionar(c)}
              className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                idSelecionado === c.idCaso
                  ? 'border-[#C5A059] bg-[#FAF8F3]'
                  : 'border-[#EAE6DC] hover:border-[#C5A059]/50'
              }`}
            >
              <span className="font-bold text-[#0E1B33] block">{c.clienteNome}</span>
              <span className="text-[10px] text-slate-500">
                {c.tipoEntidade} • {c.publicavel ? 'Publicável' : 'Interno'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-8 bg-white border border-[#D8D2C4] rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-[#0E1B33]">{idSelecionado ? 'Editar case' : 'Novo case'}</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Vincular cliente cadastrado</label>
            <select
              value={form.idCliente}
              onChange={(e) => vincularCliente(e.target.value)}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            >
              <option value="">— Selecionar —</option>
              {clientes.map((cl) => (
                <option key={cl.idCliente} value={cl.idCliente}>
                  {cl.nomeCliente}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Nome exibido</label>
            <input
              value={form.clienteNome}
              onChange={(e) => setForm({ ...form, clienteNome: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500">Tipo</label>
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
            <label className="text-[10px] font-bold uppercase text-slate-500">Ano início</label>
            <input
              value={form.anoInicio}
              onChange={(e) => setForm({ ...form, anoInicio: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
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
            <label className="text-[10px] font-bold uppercase text-slate-500">Escopo geral</label>
            <textarea
              value={form.escopoGeral}
              onChange={(e) => setForm({ ...form, escopoGeral: e.target.value })}
              rows={2}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Descrição contida (pública)</label>
            <textarea
              value={form.descricaoContida}
              onChange={(e) => setForm({ ...form, descricaoContida: e.target.value })}
              rows={3}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500">Destaque métrico</label>
            <input
              value={form.destaqueMetrico}
              onChange={(e) => setForm({ ...form, destaqueMetrico: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-500">Status ATA</label>
            <select
              value={form.statusAta}
              onChange={(e) => setForm({ ...form, statusAta: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            >
              <option value="vigente">Vigente</option>
              <option value="emExecucao">Em execução</option>
              <option value="renovado">Renovado</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-[10px] font-bold uppercase text-slate-500">Modalidade contratação</label>
            <input
              value={form.modalidadeContratacao}
              onChange={(e) => setForm({ ...form, modalidadeContratacao: e.target.value })}
              className="w-full mt-1 px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <MidiaUploadField
              campoId={`case-${idSelecionado ?? 'novo'}`}
              label="Imagem capa"
              valor={form.imagemCapaUrl}
              onChange={(url) => setForm({ ...form, imagemCapaUrl: url })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={form.publicavel}
              onChange={(e) => setForm({ ...form, publicavel: e.target.checked })}
            />
            Publicável no hub / página Clientes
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
