import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Plus, Shield, UserCheck, UserX } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, queryKeys } from '../../services/api';
import {
  LABEL_PERFIL_INTERNO,
  OPCOES_PERFIL_INTERNO,
  PERFIS_CLIENTES,
  type PerfilInterno,
} from '../../lib/permissoes';

interface UsuarioAdmin {
  idUsuario: string;
  nomeCompleto: string;
  emailInstitucional: string;
  orgaoVinculado: string;
  cargoFuncao: string;
  perfilAcesso: string;
  codigoContratoAta?: string | null;
  estaAtivo: boolean;
  senhaPendenteDefinicao: boolean;
  dataCriacao: string;
  ultimoAcessoTimestamp?: string | null;
}

const inputClasse =
  'w-full px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs text-[#0E1B33] focus:outline-none focus:border-[#C5A059] bg-white';

const formVazio = {
  nomeCompleto: '',
  emailInstitucional: '',
  orgaoVinculado: 'Acme Educação',
  cargoFuncao: '',
  perfilAcesso: 'marketing' as string,
  codigoContratoAta: '',
  enviarConvite: true,
};

function labelPerfil(perfil: string) {
  if (perfil in LABEL_PERFIL_INTERNO) {
    return LABEL_PERFIL_INTERNO[perfil as PerfilInterno];
  }
  if (perfil === 'equipeInterna') return 'Administrador (legado)';
  return perfil;
}

export function UsuariosAdminPanel() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(formVazio);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<'todos' | 'internos' | 'clientes'>('internos');

  const { data: usuarios = [], isLoading } = useQuery({
    queryKey: queryKeys.adminUsuarios(filtro),
    queryFn: async () => (await adminApi.usuarios(filtro)).data.data as UsuarioAdmin[],
  });

  const criarMutation = useMutation({
    mutationFn: () =>
      adminApi.criarUsuario({
        nomeCompleto: form.nomeCompleto.trim(),
        emailInstitucional: form.emailInstitucional.trim(),
        orgaoVinculado: form.orgaoVinculado.trim(),
        cargoFuncao: form.cargoFuncao.trim(),
        perfilAcesso: form.perfilAcesso,
        codigoContratoAta: form.codigoContratoAta.trim() || null,
        enviarConvite: form.enviarConvite,
      }),
    onSuccess: () => {
      toast.success('Usuário criado. Convite enviado por e-mail (se habilitado).');
      setForm(formVazio);
      queryClient.invalidateQueries({ queryKey: ['adminUsuarios'] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Erro ao criar usuário';
      toast.error(msg);
    },
  });

  const atualizarMutation = useMutation({
    mutationFn: (payload: { id: string; data: Record<string, unknown> }) =>
      adminApi.atualizarUsuario(payload.id, payload.data),
    onSuccess: () => {
      toast.success('Usuário atualizado');
      setEditandoId(null);
      queryClient.invalidateQueries({ queryKey: ['adminUsuarios'] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Erro ao atualizar';
      toast.error(msg);
    },
  });

  const resetMutation = useMutation({
    mutationFn: (id: string) => adminApi.redefinirSenhaUsuario(id),
    onSuccess: () => toast.success('E-mail de redefinição enviado'),
    onError: () => toast.error('Falha ao enviar redefinição'),
  });

  const opcoesPerfil = useMemo(
    () => [
      ...OPCOES_PERFIL_INTERNO,
      ...PERFIS_CLIENTES.map((id) => ({ value: id, label: id })),
    ],
    []
  );

  const salvarEdicao = (u: UsuarioAdmin, patch: Partial<UsuarioAdmin>) => {
    atualizarMutation.mutate({
      id: u.idUsuario,
      data: {
        nomeCompleto: patch.nomeCompleto ?? u.nomeCompleto,
        cargoFuncao: patch.cargoFuncao ?? u.cargoFuncao,
        orgaoVinculado: patch.orgaoVinculado ?? u.orgaoVinculado,
        perfilAcesso: patch.perfilAcesso ?? u.perfilAcesso,
        codigoContratoAta: patch.codigoContratoAta ?? u.codigoContratoAta,
        estaAtivo: patch.estaAtivo ?? u.estaAtivo,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#D8D2C4] rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-4 h-4 text-[#C5A059]" />
          <h3 className="text-sm font-bold text-[#0E1B33]">Novo usuário</h3>
        </div>
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.nomeCompleto.trim() || !form.emailInstitucional.trim() || !form.cargoFuncao.trim()) {
              toast.info('Preencha nome, e-mail e cargo');
              return;
            }
            criarMutation.mutate();
          }}
        >
          <input
            className={inputClasse}
            placeholder="Nome completo"
            value={form.nomeCompleto}
            onChange={(e) => setForm((f) => ({ ...f, nomeCompleto: e.target.value }))}
            required
          />
          <input
            className={inputClasse}
            type="email"
            placeholder="E-mail institucional"
            value={form.emailInstitucional}
            onChange={(e) => setForm((f) => ({ ...f, emailInstitucional: e.target.value }))}
            required
          />
          <input
            className={inputClasse}
            placeholder="Cargo / função"
            value={form.cargoFuncao}
            onChange={(e) => setForm((f) => ({ ...f, cargoFuncao: e.target.value }))}
            required
          />
          <input
            className={inputClasse}
            placeholder="Órgão / empresa"
            value={form.orgaoVinculado}
            onChange={(e) => setForm((f) => ({ ...f, orgaoVinculado: e.target.value }))}
          />
          <select
            className={inputClasse}
            value={form.perfilAcesso}
            onChange={(e) => setForm((f) => ({ ...f, perfilAcesso: e.target.value }))}
          >
            {opcoesPerfil.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <input
            className={inputClasse}
            placeholder="Código contrato/ATA (clientes)"
            value={form.codigoContratoAta}
            onChange={(e) => setForm((f) => ({ ...f, codigoContratoAta: e.target.value }))}
          />
          <label className="text-xs text-slate-600 flex items-center gap-2 md:col-span-2">
            <input
              type="checkbox"
              checked={form.enviarConvite}
              onChange={(e) => setForm((f) => ({ ...f, enviarConvite: e.target.checked }))}
            />
            Enviar convite por e-mail para definir senha
          </label>
          <button
            type="submit"
            disabled={criarMutation.isPending}
            className="md:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#112038] text-white text-xs font-bold disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" />
            {criarMutation.isPending ? 'Criando...' : 'Criar usuário'}
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['internos', 'clientes', 'todos'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiltro(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              filtro === f ? 'bg-[#112038] text-white border-[#C5A059]' : 'bg-white border-[#D8D2C4]'
            }`}
          >
            {f === 'internos' ? 'Equipe' : f === 'clientes' ? 'Clientes' : 'Todos'}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#D8D2C4] rounded-2xl overflow-hidden shadow-sm">
        {isLoading ? (
          <p className="p-4 text-sm text-slate-500">Carregando usuários...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-semibold">Nome</th>
                  <th className="px-3 py-2 font-semibold">Perfil</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => {
                  const editando = editandoId === u.idUsuario;
                  return (
                    <tr key={u.idUsuario} className="border-t border-[#EEEAE0]">
                      <td className="px-3 py-3 align-top">
                        {editando ? (
                          <div className="space-y-1 min-w-[200px]">
                            <input
                              className={inputClasse}
                              defaultValue={u.nomeCompleto}
                              id={`nome-${u.idUsuario}`}
                            />
                            <input
                              className={inputClasse}
                              defaultValue={u.cargoFuncao}
                              id={`cargo-${u.idUsuario}`}
                            />
                            <p className="text-[10px] text-slate-400">{u.emailInstitucional}</p>
                          </div>
                        ) : (
                          <div>
                            <p className="font-semibold text-[#0E1B33]">{u.nomeCompleto}</p>
                            <p className="text-slate-500">{u.emailInstitucional}</p>
                            <p className="text-[10px] text-slate-400">{u.cargoFuncao}</p>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 align-top">
                        {editando ? (
                          <select className={inputClasse} defaultValue={u.perfilAcesso} id={`perfil-${u.idUsuario}`}>
                            {opcoesPerfil.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="inline-flex px-2 py-1 rounded-lg bg-[#F8F7F4] font-semibold">
                            {labelPerfil(u.perfilAcesso)}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 align-top">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-lg font-bold ${
                              u.estaAtivo ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {u.estaAtivo ? 'Ativo' : 'Inativo'}
                          </span>
                          {u.senhaPendenteDefinicao && (
                            <p className="text-[10px] text-amber-700">Senha pendente</p>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 align-top">
                        <div className="flex flex-wrap gap-1">
                          {editando ? (
                            <>
                              <button
                                type="button"
                                className="px-2 py-1 rounded-lg bg-[#112038] text-white font-bold"
                                onClick={() => {
                                  const nome = (
                                    document.getElementById(`nome-${u.idUsuario}`) as HTMLInputElement
                                  )?.value;
                                  const cargo = (
                                    document.getElementById(`cargo-${u.idUsuario}`) as HTMLInputElement
                                  )?.value;
                                  const perfil = (
                                    document.getElementById(`perfil-${u.idUsuario}`) as HTMLSelectElement
                                  )?.value;
                                  salvarEdicao(u, {
                                    nomeCompleto: nome,
                                    cargoFuncao: cargo,
                                    perfilAcesso: perfil,
                                  });
                                }}
                              >
                                Salvar
                              </button>
                              <button
                                type="button"
                                className="px-2 py-1 rounded-lg border"
                                onClick={() => setEditandoId(null)}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="px-2 py-1 rounded-lg border font-semibold"
                              onClick={() => setEditandoId(u.idUsuario)}
                            >
                              Editar
                            </button>
                          )}
                          <button
                            type="button"
                            className="px-2 py-1 rounded-lg border inline-flex items-center gap-1"
                            title={u.estaAtivo ? 'Desativar' : 'Ativar'}
                            onClick={() => salvarEdicao(u, { estaAtivo: !u.estaAtivo })}
                          >
                            {u.estaAtivo ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                            {u.estaAtivo ? 'Desativar' : 'Ativar'}
                          </button>
                          <button
                            type="button"
                            className="px-2 py-1 rounded-lg border inline-flex items-center gap-1"
                            disabled={resetMutation.isPending || !u.estaAtivo}
                            onClick={() => resetMutation.mutate(u.idUsuario)}
                          >
                            <KeyRound className="w-3 h-3" /> Reset senha
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
