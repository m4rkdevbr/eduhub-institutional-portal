import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Send, Trash2, Download, RefreshCw, CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '../../services/api';
import { EditorRichText } from '../cms/EditorRichText';

interface Campanha {
  idCampanha: string;
  tituloInterno: string;
  assuntoEmail: string;
  corpoHtml: string;
  segmentoPerfil?: string | null;
  statusCampanha: string;
  totalEnviados: number;
  dataAgendamento?: string | null;
}

interface Inscrito {
  idInscrito: string;
  emailInscrito: string;
  nomeOpcional?: string | null;
  perfilSegmento?: string | null;
  ativo: boolean;
  dataInscricao: string;
}

const SEGMENTOS = [
  { value: '', label: 'Todos os inscritos' },
  { value: 'gestorPublico', label: 'Gestor público' },
  { value: 'equipePedagogica', label: 'Equipe pedagógica' },
  { value: 'auditoriaControle', label: 'Auditoria' },
];

export function NewsletterAdminPanel({ somenteLeitura = false }: { somenteLeitura?: boolean }) {
  const queryClient = useQueryClient();
  const [idSelecionado, setIdSelecionado] = useState<string | null>(null);
  const [tituloInterno, setTituloInterno] = useState('');
  const [assuntoEmail, setAssuntoEmail] = useState('');
  const [corpoHtml, setCorpoHtml] = useState('<p></p>');
  const [segmentoPerfil, setSegmentoPerfil] = useState('');
  const [dataAgendamento, setDataAgendamento] = useState('');

  const campanhasQuery = useQuery({
    queryKey: ['adminCampanhas'],
    queryFn: async () => (await adminApi.campanhas()).data.data as Campanha[],
  });

  const inscritosQuery = useQuery({
    queryKey: ['adminInscritos'],
    queryFn: async () => (await adminApi.inscritos()).data.data as Inscrito[],
  });

  const campanhas = campanhasQuery.data ?? [];
  const inscritos = inscritosQuery.data ?? [];

  const invalidar = () => {
    queryClient.invalidateQueries({ queryKey: ['adminCampanhas'] });
    queryClient.invalidateQueries({ queryKey: ['adminInscritos'] });
    queryClient.invalidateQueries({ queryKey: ['adminDashboard'] });
  };

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        tituloInterno: tituloInterno.trim(),
        assuntoEmail: assuntoEmail.trim(),
        corpoHtml,
        segmentoPerfil: segmentoPerfil || undefined,
      };
      if (idSelecionado) return adminApi.atualizarCampanha(idSelecionado, payload);
      return adminApi.criarCampanha(payload);
    },
    onSuccess: (res) => {
      invalidar();
      const salva = res.data.data as Campanha;
      setIdSelecionado(salva.idCampanha);
      toast.success('Campanha salva');
    },
    onError: () => toast.error('Erro ao salvar campanha'),
  });

  const dispararMutation = useMutation({
    mutationFn: (id: string) => adminApi.dispararCampanha(id),
    onSuccess: (res) => {
      invalidar();
      toast.success(res.data.message ?? 'Disparo iniciado');
    },
    onError: () => toast.error('Erro ao disparar'),
  });

  const agendarMutation = useMutation({
    mutationFn: ({ id, quando }: { id: string; quando: string }) =>
      adminApi.agendarCampanha(id, new Date(quando).toISOString()),
    onSuccess: (res) => {
      invalidar();
      toast.success(res.data.message ?? 'Campanha agendada');
    },
    onError: () => toast.error('Erro ao agendar — verifique data futura'),
  });

  const excluirMutation = useMutation({
    mutationFn: (id: string) => adminApi.excluirCampanha(id),
    onSuccess: () => {
      invalidar();
      novo();
      toast.success('Campanha excluída');
    },
    onError: () => toast.error('Erro ao excluir'),
  });

  const selecionar = (c: Campanha) => {
    setIdSelecionado(c.idCampanha);
    setTituloInterno(c.tituloInterno);
    setAssuntoEmail(c.assuntoEmail);
    setCorpoHtml(c.corpoHtml || '<p></p>');
    setSegmentoPerfil(c.segmentoPerfil ?? '');
    setDataAgendamento(c.dataAgendamento ? c.dataAgendamento.slice(0, 16) : '');
  };

  const novo = () => {
    setIdSelecionado(null);
    setTituloInterno('');
    setAssuntoEmail('');
    setCorpoHtml('<p></p>');
    setSegmentoPerfil('');
    setDataAgendamento('');
  };

  const salvar = () => {
    if (!tituloInterno.trim() || !assuntoEmail.trim()) {
      toast.info('Preencha título interno e assunto');
      return;
    }
    salvarMutation.mutate();
  };

  const exportarCsv = () => {
    const linhas = [
      'email,nome,segmento,ativo,data_inscricao',
      ...inscritos.map(
        (i) =>
          `"${i.emailInscrito}","${(i.nomeOpcional ?? '').replace(/"/g, '""')}","${i.perfilSegmento ?? ''}",${i.ativo},"${i.dataInscricao}"`
      ),
    ];
    const blob = new Blob([linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inscritos-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exportado');
  };

  const inputClasse = 'w-full px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs focus:outline-none focus:border-[#C5A059]';

  return (
    <div className="space-y-6">
      {somenteLeitura && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Seu perfil tem acesso somente leitura à newsletter.
        </div>
      )}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 bg-white border rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0E1B33]">Campanhas ({campanhas.length})</h3>
            <div className="flex gap-1">
              <button type="button" onClick={() => campanhasQuery.refetch()} className="p-1.5 rounded-lg border">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              {!somenteLeitura && (
              <button type="button" onClick={novo} className="p-1.5 rounded-lg bg-[#112038] text-white">
                <Plus className="w-3.5 h-3.5" />
              </button>
              )}
            </div>
          </div>
          <div className="space-y-2 max-h-[320px] overflow-y-auto">
            {campanhas.map((c) => (
              <button
                key={c.idCampanha}
                type="button"
                onClick={() => selecionar(c)}
                className={`w-full text-left p-3 rounded-xl border text-xs ${
                  idSelecionado === c.idCampanha ? 'border-[#C5A059] bg-[#FAF9F6]' : 'border-[#EAE6DC]'
                }`}
              >
                <p className="font-bold line-clamp-1">{c.tituloInterno}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {c.statusCampanha} · {c.totalEnviados} enviados
                  {c.dataAgendamento ? ` · ${new Date(c.dataAgendamento).toLocaleString('pt-BR')}` : ''}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-8 bg-white border rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap gap-2 justify-end">
            {!somenteLeitura && (
            <button type="button" onClick={salvar} disabled={salvarMutation.isPending} className="px-3 py-1.5 rounded-lg bg-slate-100 text-[10px] font-bold inline-flex items-center gap-1">
              <Save className="w-3 h-3" /> Salvar rascunho
            </button>
            )}
            {!somenteLeitura && idSelecionado && (
              <>
                <button
                  type="button"
                  onClick={() => dispararMutation.mutate(idSelecionado)}
                  disabled={dispararMutation.isPending}
                  className="px-3 py-1.5 rounded-lg bg-[#112038] text-white text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <Send className="w-3 h-3" /> Disparar agora
                </button>
                {dataAgendamento && (
                  <button
                    type="button"
                    onClick={() => agendarMutation.mutate({ id: idSelecionado, quando: dataAgendamento })}
                    disabled={agendarMutation.isPending}
                    className="px-3 py-1.5 rounded-lg border border-[#C5A059] text-[#8C6B23] text-[10px] font-bold inline-flex items-center gap-1"
                  >
                    <CalendarClock className="w-3 h-3" /> Agendar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Excluir campanha?')) excluirMutation.mutate(idSelecionado);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-[10px] font-bold inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Excluir
                </button>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Título interno *</label>
              <input value={tituloInterno} onChange={(e) => setTituloInterno(e.target.value)} className={inputClasse} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Assunto do e-mail *</label>
              <input value={assuntoEmail} onChange={(e) => setAssuntoEmail(e.target.value)} className={inputClasse} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Segmentação</label>
              <select value={segmentoPerfil} onChange={(e) => setSegmentoPerfil(e.target.value)} className={inputClasse}>
                {SEGMENTOS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Agendar envio (opcional)</label>
              <input
                type="datetime-local"
                value={dataAgendamento}
                onChange={(e) => setDataAgendamento(e.target.value)}
                className={inputClasse}
              />
              <p className="text-[10px] text-slate-500 mt-1">
                O worker verifica campanhas agendadas a cada minuto. Salve a campanha antes de agendar.
              </p>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Corpo (editor rico)</label>
              <EditorRichText valor={corpoHtml} onChange={setCorpoHtml} placeholder="Conteúdo da campanha..." />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-bold text-[#0E1B33]">Inscritos ({inscritos.filter((i) => i.ativo).length} ativos)</h3>
          <button type="button" onClick={exportarCsv} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-bold">
            <Download className="w-3.5 h-3.5" /> Exportar CSV
          </button>
        </div>
        <div className="overflow-x-auto max-h-[240px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left sticky top-0">
              <tr>
                <th className="p-2">E-mail</th>
                <th className="p-2">Nome</th>
                <th className="p-2">Segmento</th>
                <th className="p-2">Status</th>
                <th className="p-2">Inscrição</th>
              </tr>
            </thead>
            <tbody>
              {inscritos.map((i) => (
                <tr key={i.idInscrito} className="border-t">
                  <td className="p-2">{i.emailInscrito}</td>
                  <td className="p-2">{i.nomeOpcional || '—'}</td>
                  <td className="p-2">{i.perfilSegmento || '—'}</td>
                  <td className="p-2">{i.ativo ? 'Ativo' : 'Inativo'}</td>
                  <td className="p-2">{new Date(i.dataInscricao).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
