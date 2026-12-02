import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Link2,
  Users,
  Mail,
  FileText,
  Plus,
  ExternalLink,
  QrCode,
  BarChart3,
  Upload,
  CheckCircle2,
  Shield,
  Headphones,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { adminApi, queryKeys } from '../services/api';
import { NewsletterAdminPanel } from '../components/admin/NewsletterAdminPanel';
import { UsuariosAdminPanel } from '../components/admin/UsuariosAdminPanel';
import { RequireEquipeInterna, ShellEquipeInterna } from '../components/RequireEquipeInterna';
import { usePermissoes } from '../hooks/usePermissoes';
import type { LinkMidiaDirecionada, LinkAnalyticsItem, LinkAnalyticsResumo, DocumentoRestrito } from '../types';

type AbaAdmin = 'dashboard' | 'links' | 'leads' | 'documentos' | 'newsletter' | 'usuarios' | 'chamados';

type VerticalEscolhida = LinkMidiaDirecionada['verticalEscolhida'];
type FinalidadeAcesso = LinkMidiaDirecionada['finalidadeAcesso'];
type CategoriaDocumento = 'ataPreco' | 'termoReferencia' | 'parecerJuridico' | 'relatorioImpacto';

interface LeadAdmin {
  idLead: string;
  emailContato: string;
  nomeCompleto?: string | null;
  telefone?: string | null;
  orgaoInteresse?: string | null;
  origemCaptacao: string;
  dataCaptacao: string;
  foiContactado: boolean;
}

interface FormLink {
  nomeClienteAlvo: string;
  verticalEscolhida: VerticalEscolhida;
  finalidadeAcesso: FinalidadeAcesso;
  contatoResponsavel: string;
  dataExpiracao: string;
  urlRedirecionamento: string;
  statusAcesso: LinkMidiaDirecionada['statusAcesso'];
}

interface FormDocumento {
  codigoDocumento: string;
  titulo: string;
  categoriaDocumento: CategoriaDocumento;
  orgaoEmissor: string;
  numeroProcesso: string;
  codigoContratoAta: string;
  arquivo: File | null;
}

const VERTICAIS: { value: VerticalEscolhida; label: string }[] = [
  { value: 'educacao360', label: 'Educação 360°' },
  { value: 'saudeMentalAura', label: 'Módulo Aura — Saúde Mental' },
  { value: 'sinalizacaoEscolar', label: 'Sinalização Escolar' },
  { value: 'esgCompliance', label: 'ESG & Compliance' },
];

const FINALIDADES: { value: FinalidadeAcesso; label: string }[] = [
  { value: 'adesaoAta', label: 'Adesão à Ata' },
  { value: 'propostaTecnica', label: 'Proposta Técnica' },
  { value: 'demonstracaoEvidencias', label: 'Demonstração de Evidências' },
  { value: 'termoReferencia', label: 'Termo de Referência' },
];

const CATEGORIAS_DOC: { value: CategoriaDocumento; label: string }[] = [
  { value: 'ataPreco', label: 'Ata de Preço' },
  { value: 'termoReferencia', label: 'Termo de Referência' },
  { value: 'parecerJuridico', label: 'Parecer Jurídico' },
  { value: 'relatorioImpacto', label: 'Relatório de Impacto' },
];

const inputClasse =
  'w-full px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs text-[#0E1B33] focus:outline-none focus:border-[#C5A059] bg-white';

const formLinkVazio = (contato = ''): FormLink => ({
  nomeClienteAlvo: '',
  verticalEscolhida: 'educacao360',
  finalidadeAcesso: 'propostaTecnica',
  contatoResponsavel: contato,
  dataExpiracao: '',
  urlRedirecionamento: '',
  statusAcesso: 'ativo',
});

function dataExpiracaoParaInput(valor?: string | null): string {
  if (!valor) return '';
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

const formDocumentoVazio = (): FormDocumento => ({
  codigoDocumento: '',
  titulo: '',
  categoriaDocumento: 'ataPreco',
  orgaoEmissor: '',
  numeroProcesso: '',
  codigoContratoAta: '',
  arquivo: null,
});

function AdminConteudo() {
  const { usuario } = useAuth();
  const { pode } = usePermissoes();
  const [aba, setAba] = useState<AbaAdmin>('dashboard');
  const [subAbaLinks, setSubAbaLinks] = useState<'lista' | 'analytics' | 'criar'>('lista');
  const [formLink, setFormLink] = useState<FormLink>(() => formLinkVazio(usuario?.nomeCompleto ?? ''));
  const [linkEditandoId, setLinkEditandoId] = useState<string | null>(null);
  const [excluindoLinkId, setExcluindoLinkId] = useState<string | null>(null);
  const [salvandoLink, setSalvandoLink] = useState(false);
  const [formDoc, setFormDoc] = useState<FormDocumento>(formDocumentoVazio);
  const [salvandoDoc, setSalvandoDoc] = useState(false);
  const [marcandoLeadId, setMarcandoLeadId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (usuario?.nomeCompleto) {
      setFormLink((prev) =>
        prev.contatoResponsavel ? prev : { ...prev, contatoResponsavel: usuario.nomeCompleto }
      );
    }
  }, [usuario?.nomeCompleto]);

  useEffect(() => {
    const mapa: { id: AbaAdmin; ok: boolean }[] = [
      { id: 'dashboard', ok: pode('dashboard.ver') },
      { id: 'links', ok: pode('links.ver') },
      { id: 'leads', ok: pode('leads.ver') },
      { id: 'documentos', ok: pode('documentos.ver') },
      { id: 'newsletter', ok: pode('newsletter.ver') },
      { id: 'chamados', ok: pode('chamados.ver') },
      { id: 'usuarios', ok: pode('usuarios.gerenciar') },
    ];
    const atualOk = mapa.find((m) => m.id === aba)?.ok;
    if (!atualOk) {
      const primeira = mapa.find((m) => m.ok);
      if (primeira) setAba(primeira.id);
    }
  }, [aba, usuario?.perfilAcesso]);

  const { data: dashboard } = useQuery({
    queryKey: queryKeys.adminDashboard,
    queryFn: async () => (await adminApi.dashboard()).data.data,
    enabled: pode('dashboard.ver'),
  });

  const { data: leads } = useQuery({
    queryKey: queryKeys.adminLeads,
    queryFn: async () => (await adminApi.leads()).data.data as LeadAdmin[],
    enabled: pode('leads.ver') && aba === 'leads',
  });

  const { data: links } = useQuery({
    queryKey: queryKeys.adminLinks,
    queryFn: async () => (await adminApi.links()).data.data as LinkMidiaDirecionada[],
    enabled: pode('links.ver') && aba === 'links',
  });

  const { data: linkAnalyticsPayload } = useQuery({
    queryKey: queryKeys.adminLinkAnalytics,
    queryFn: async () => {
      const res = await adminApi.linkAnalytics();
      return {
        data: (res.data.data ?? []) as LinkAnalyticsItem[],
        resumo: (res.data.resumo ?? null) as LinkAnalyticsResumo | null,
      };
    },
    enabled: pode('links.ver') && aba === 'links' && subAbaLinks === 'analytics',
  });
  const linkAnalytics = linkAnalyticsPayload?.data;
  const linkAnalyticsResumo = linkAnalyticsPayload?.resumo;

  const { data: documentos } = useQuery({
    queryKey: queryKeys.adminDocumentos,
    queryFn: async () => (await adminApi.documentos()).data.data as DocumentoRestrito[],
    enabled: pode('documentos.ver') && aba === 'documentos',
  });

  const { data: chamados } = useQuery({
    queryKey: queryKeys.adminChamados,
    queryFn: async () => (await adminApi.chamados()).data.data as Array<{
      idChamado: string;
      titulo: string;
      statusChamado: string;
      dataAbertura: string;
      usuario?: { nomeCompleto?: string; emailInstitucional?: string; orgaoVinculado?: string };
    }>,
    enabled: pode('chamados.ver') && aba === 'chamados',
  });

  const atualizarFormLink = <K extends keyof FormLink>(campo: K, valor: FormLink[K]) => {
    setFormLink((prev) => ({ ...prev, [campo]: valor }));
  };

  const abrirNovoLink = () => {
    setLinkEditandoId(null);
    setFormLink(formLinkVazio(usuario?.nomeCompleto ?? ''));
    setSubAbaLinks('criar');
  };

  const abrirEditarLink = (link: LinkMidiaDirecionada) => {
    setLinkEditandoId(link.idLink);
    setFormLink({
      nomeClienteAlvo: link.nomeClienteAlvo,
      verticalEscolhida: link.verticalEscolhida,
      finalidadeAcesso: link.finalidadeAcesso,
      contatoResponsavel: link.contatoResponsavel ?? usuario?.nomeCompleto ?? '',
      dataExpiracao: dataExpiracaoParaInput(link.dataExpiracao),
      urlRedirecionamento: link.urlRedirecionamento ?? '',
      statusAcesso: link.statusAcesso,
    });
    setSubAbaLinks('criar');
  };

  const cancelarFormLink = () => {
    setLinkEditandoId(null);
    setFormLink(formLinkVazio(usuario?.nomeCompleto ?? ''));
    setSubAbaLinks('lista');
  };

  const criarLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLink.nomeClienteAlvo.trim()) {
      toast.info('Informe o nome do cliente alvo');
      return;
    }
    setSalvandoLink(true);
    const payload: Record<string, unknown> = {
      nomeClienteAlvo: formLink.nomeClienteAlvo.trim(),
      verticalEscolhida: formLink.verticalEscolhida,
      finalidadeAcesso: formLink.finalidadeAcesso,
      contatoResponsavel: formLink.contatoResponsavel.trim() || usuario?.nomeCompleto || null,
      urlRedirecionamento: formLink.urlRedirecionamento.trim() || null,
    };
    if (formLink.dataExpiracao) {
      payload.dataExpiracao = formLink.dataExpiracao;
    } else if (linkEditandoId) {
      payload.dataExpiracao = null;
    }
    if (linkEditandoId) {
      payload.statusAcesso = formLink.statusAcesso;
    }
    try {
      if (linkEditandoId) {
        await adminApi.atualizarLink(linkEditandoId, payload);
        toast.success('Link atualizado!');
      } else {
        await adminApi.criarLink(payload);
        toast.success('Link criado!');
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.adminLinks });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminLinkAnalytics });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard });
      setLinkEditandoId(null);
      setFormLink(formLinkVazio(usuario?.nomeCompleto ?? ''));
      setSubAbaLinks('lista');
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const msgApi = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      if (status === 401) {
        toast.error('Sessão expirada. Faça login novamente.');
      } else {
        toast.error(
          msgApi || (linkEditandoId ? 'Erro ao atualizar link' : 'Erro ao criar link')
        );
      }
    } finally {
      setSalvandoLink(false);
    }
  };

  const excluirLink = async (link: LinkMidiaDirecionada) => {
    if (
      !window.confirm(
        `Excluir o link de "${link.nomeClienteAlvo}"?\nToken: ${link.codigoToken}\n\nEsta ação remove também o histórico de visualizações.`
      )
    ) {
      return;
    }
    setExcluindoLinkId(link.idLink);
    try {
      await adminApi.excluirLink(link.idLink);
      toast.success('Link excluído');
      if (linkEditandoId === link.idLink) cancelarFormLink();
      queryClient.invalidateQueries({ queryKey: queryKeys.adminLinks });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminLinkAnalytics });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        toast.error('Sessão expirada. Faça login novamente.');
      } else {
        toast.error('Erro ao excluir link');
      }
    } finally {
      setExcluindoLinkId(null);
    }
  };

  const atualizarFormDoc = <K extends keyof FormDocumento>(campo: K, valor: FormDocumento[K]) => {
    setFormDoc((prev) => ({ ...prev, [campo]: valor }));
  };

  const marcarContactado = async (idLead: string) => {
    setMarcandoLeadId(idLead);
    try {
      await adminApi.marcarLeadContactado(idLead);
      queryClient.invalidateQueries({ queryKey: queryKeys.adminLeads });
      toast.success('Lead marcado como contactado');
    } catch {
      toast.error('Erro ao atualizar lead');
    } finally {
      setMarcandoLeadId(null);
    }
  };

  const criarDocumento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDoc.codigoDocumento.trim() || !formDoc.titulo.trim()) {
      toast.info('Preencha código e título do documento');
      return;
    }
    if (!formDoc.arquivo) {
      toast.info('Selecione um arquivo PDF');
      return;
    }
    if (formDoc.arquivo.type !== 'application/pdf' && !formDoc.arquivo.name.toLowerCase().endsWith('.pdf')) {
      toast.info('Apenas PDF é permitido');
      return;
    }

    setSalvandoDoc(true);
    try {
      const uploadRes = await adminApi.uploadDocumento(formDoc.arquivo);
      const upload = uploadRes.data.data as {
        caminhoArquivoArmazenado: string;
        tamanhoArquivoMb: number;
        formatoExtensao?: string;
      };

      await adminApi.criarDocumento({
        codigoDocumento: formDoc.codigoDocumento.trim(),
        titulo: formDoc.titulo.trim(),
        categoriaDocumento: formDoc.categoriaDocumento,
        orgaoEmissor: formDoc.orgaoEmissor.trim() || undefined,
        numeroProcesso: formDoc.numeroProcesso.trim() || undefined,
        codigoContratoAta: formDoc.codigoContratoAta.trim() || undefined,
        caminhoArquivoArmazenado: upload.caminhoArquivoArmazenado,
        tamanhoArquivoMb: upload.tamanhoArquivoMb,
        formatoExtensao: upload.formatoExtensao || 'pdf',
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.adminDocumentos });
      toast.success('Documento cadastrado!');
      setFormDoc(formDocumentoVazio());
    } catch {
      toast.error('Erro ao cadastrar documento');
    } finally {
      setSalvandoDoc(false);
    }
  };

  const abas: { id: AbaAdmin; label: string; icon: React.ElementType; visivel: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, visivel: pode('dashboard.ver') },
    { id: 'links', label: 'Links', icon: Link2, visivel: pode('links.ver') },
    { id: 'leads', label: 'Leads', icon: Users, visivel: pode('leads.ver') },
    { id: 'documentos', label: 'Documentos', icon: FileText, visivel: pode('documentos.ver') },
    { id: 'newsletter', label: 'Newsletter', icon: Mail, visivel: pode('newsletter.ver') },
    { id: 'chamados', label: 'Chamados', icon: Headphones, visivel: pode('chamados.ver') },
    { id: 'usuarios', label: 'Usuários', icon: Shield, visivel: pode('usuarios.gerenciar') },
  ];

  return (
    <ShellEquipeInterna titulo="Admin Operacional" abaAtiva="admin">
      <div className="flex flex-wrap gap-2 mb-6">
        {abas
          .filter((a) => a.visivel)
          .map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setAba(id)}
            className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border ${
              aba === id ? 'bg-[#112038] text-white border-[#C5A059]' : 'bg-white border-[#D8D2C4]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {aba === 'dashboard' && dashboard && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Leads', val: dashboard.leads },
              { label: 'Links', val: dashboard.links },
              { label: 'Inscritos', val: dashboard.inscritos },
              { label: 'Artigos', val: dashboard.artigos },
            ].map((k) => (
              <div key={k.label} className="bg-white rounded-2xl border p-5">
                <p className="text-xs uppercase text-slate-400 font-bold">{k.label}</p>
                <p className="text-3xl font-extrabold text-[#0B1526] mt-1">{k.val}</p>
              </div>
            ))}
          </div>

          {dashboard.topLinks?.length > 0 && (
            <div className="mt-6 bg-white rounded-2xl border p-5">
              <h2 className="text-sm font-bold text-[#0B1526] flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-[#C5A059]" /> Top links por visualizações
              </h2>
              <div className="space-y-2">
                {dashboard.topLinks.map(
                  (l: { nomeClienteAlvo: string; visualizacoesRegistradas: number; verticalEscolhida: string }) => (
                    <div
                      key={l.nomeClienteAlvo + l.verticalEscolhida}
                      className="flex items-center justify-between text-sm border-b border-slate-100 pb-2"
                    >
                      <span className="font-medium">{l.nomeClienteAlvo}</span>
                      <span className="text-slate-500">
                        {l.visualizacoesRegistradas} views · {l.verticalEscolhida}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          <div className="mt-6 bg-white rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-[#0B1526]">Conteúdo do hub (CMS)</p>
              <p className="text-sm text-slate-500 mt-1">Artigos, carrossel, parceiros e mídias.</p>
            </div>
            <Link
              to="/cms"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#112038] text-white text-sm font-bold rounded-xl"
            >
              <ExternalLink className="w-4 h-4" /> Abrir CMS
            </Link>
          </div>
        </>
      )}

      {aba === 'links' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubAbaLinks('lista')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                subAbaLinks === 'lista' ? 'bg-[#112038] text-white' : 'bg-white border'
              }`}
            >
              Lista
            </button>
            <button
              type="button"
              onClick={() => setSubAbaLinks('analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                subAbaLinks === 'analytics' ? 'bg-[#112038] text-white' : 'bg-white border'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" /> Analytics
            </button>
            {pode('links.gerenciar') && (
            <button
              type="button"
              onClick={abrirNovoLink}
              className={`flex items-center gap-2 px-4 py-1.5 font-bold rounded-lg text-xs ml-auto ${
                subAbaLinks === 'criar' && !linkEditandoId
                  ? 'bg-[#112038] text-white'
                  : 'bg-[#C5A059] text-[#0B1526]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" /> Novo link
            </button>
            )}
          </div>

          {subAbaLinks === 'criar' && pode('links.gerenciar') && (
            <form onSubmit={criarLink} className="bg-white rounded-2xl border p-5 space-y-4 max-w-2xl">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-sm font-bold text-[#0B1526]">
                  {linkEditandoId ? 'Editar link direcionado' : 'Criar link direcionado'}
                </h2>
                <button
                  type="button"
                  onClick={cancelarFormLink}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0B1526]"
                >
                  <X className="w-3.5 h-3.5" /> Cancelar
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block sm:col-span-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Cliente alvo</span>
                  <input
                    value={formLink.nomeClienteAlvo}
                    onChange={(e) => atualizarFormLink('nomeClienteAlvo', e.target.value)}
                    className={`${inputClasse} mt-1`}
                    placeholder="Ex.: Pref. de Município Exemplo"
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Vertical</span>
                  <select
                    value={formLink.verticalEscolhida}
                    onChange={(e) => atualizarFormLink('verticalEscolhida', e.target.value as VerticalEscolhida)}
                    className={`${inputClasse} mt-1`}
                  >
                    {VERTICAIS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Finalidade</span>
                  <select
                    value={formLink.finalidadeAcesso}
                    onChange={(e) => atualizarFormLink('finalidadeAcesso', e.target.value as FinalidadeAcesso)}
                    className={`${inputClasse} mt-1`}
                  >
                    {FINALIDADES.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Contato responsável</span>
                  <input
                    value={formLink.contatoResponsavel}
                    onChange={(e) => atualizarFormLink('contatoResponsavel', e.target.value)}
                    className={`${inputClasse} mt-1`}
                    placeholder={usuario?.nomeCompleto}
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Expiração (opcional)</span>
                  <input
                    type="date"
                    value={formLink.dataExpiracao}
                    onChange={(e) => atualizarFormLink('dataExpiracao', e.target.value)}
                    className={`${inputClasse} mt-1`}
                  />
                </label>
                {linkEditandoId && (
                  <label className="block">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Status</span>
                    <select
                      value={formLink.statusAcesso}
                      onChange={(e) =>
                        atualizarFormLink(
                          'statusAcesso',
                          e.target.value as LinkMidiaDirecionada['statusAcesso']
                        )
                      }
                      className={`${inputClasse} mt-1`}
                    >
                      <option value="ativo">Ativo</option>
                      <option value="pendente">Pendente</option>
                      <option value="expirado">Expirado</option>
                    </select>
                  </label>
                )}
                <label className="block sm:col-span-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    URL de redirecionamento (opcional)
                  </span>
                  <input
                    type="url"
                    value={formLink.urlRedirecionamento}
                    onChange={(e) => atualizarFormLink('urlRedirecionamento', e.target.value)}
                    className={`${inputClasse} mt-1`}
                    placeholder="https://exemplo.com/pagina-destino"
                  />
                  <span className="mt-1 block text-[10px] text-slate-400">
                    Se preenchida, ao escanear o QR o visitante é registrado e redirecionado automaticamente
                    para este endereço (HTTP 302, sem depender do JavaScript do celular).
                    {linkEditandoId
                      ? ' Ao editar, baixe o PNG do QR novamente se o destino mudou.'
                      : ''}
                  </span>
                </label>
              </div>
              <button
                type="submit"
                disabled={salvandoLink}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#112038] text-white text-xs font-bold disabled:opacity-60"
              >
                {linkEditandoId ? (
                  <>
                    <Pencil className="w-3.5 h-3.5" />{' '}
                    {salvandoLink ? 'Salvando...' : 'Salvar alterações'}
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> {salvandoLink ? 'Criando...' : 'Criar link'}
                  </>
                )}
              </button>
            </form>
          )}

          {subAbaLinks === 'lista' && (
            <div className="bg-white rounded-2xl border overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left">
                  <tr>
                    <th className="p-3">Cliente</th>
                    <th className="p-3">Token</th>
                    <th className="p-3">Redirect</th>
                    <th className="p-3">Views</th>
                    <th className="p-3">QR</th>
                    {pode('links.gerenciar') && <th className="p-3">Ações</th>}
                  </tr>
                </thead>
                <tbody>
                  {(links ?? []).map((l) => (
                    <tr key={l.idLink} className="border-t">
                      <td className="p-3">{l.nomeClienteAlvo}</td>
                      <td className="p-3 font-mono text-xs">{l.codigoToken}</td>
                      <td className="p-3 max-w-[180px]">
                        {l.urlRedirecionamento ? (
                          <a
                            href={l.urlRedirecionamento}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[#8C6B23] font-bold truncate block hover:underline"
                            title={l.urlRedirecionamento}
                          >
                            {l.urlRedirecionamento.replace(/^https?:\/\//i, '')}
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">Landing interna</span>
                        )}
                      </td>
                      <td className="p-3">{l.visualizacoesRegistradas}</td>
                      <td className="p-3">
                        <div className="flex flex-col gap-1">
                          <a
                            href={adminApi.qrcodeUrl(l.idLink)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#8C6B23] font-bold"
                          >
                            <QrCode className="w-3.5 h-3.5" /> PNG
                          </a>
                          <a
                            href={`/api/v1/acesso/${l.codigoToken}/ir`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-bold hover:text-[#8C6B23]"
                            title="Abre o mesmo fluxo do QR (métrica + redirect)"
                          >
                            <ExternalLink className="w-3 h-3" /> Testar redirect
                          </a>
                        </div>
                      </td>
                      {pode('links.gerenciar') && (
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => abrirEditarLink(l)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#112038] hover:underline"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => excluirLink(l)}
                              disabled={excluindoLinkId === l.idLink}
                              className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {excluindoLinkId === l.idLink ? '...' : 'Apagar'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {subAbaLinks === 'analytics' && (
            <div className="space-y-4">
              {linkAnalyticsResumo && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    { label: 'Links', val: linkAnalyticsResumo.totalLinks },
                    { label: 'Ativos', val: linkAnalyticsResumo.linksAtivos },
                    { label: 'Views totais', val: linkAnalyticsResumo.totalViews },
                    { label: 'Hoje', val: linkAnalyticsResumo.viewsHoje },
                    { label: '7 dias', val: linkAnalyticsResumo.views7d },
                    { label: 'Com redirect', val: linkAnalyticsResumo.comRedirecionamento },
                  ].map((card) => (
                    <div key={card.label} className="bg-white rounded-2xl border p-4">
                      <p className="text-[10px] uppercase font-bold text-slate-400">{card.label}</p>
                      <p className="text-xl font-extrabold text-[#0B1526] mt-1">{card.val}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="bg-white rounded-2xl border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left">
                    <tr>
                      <th className="p-3">Cliente</th>
                      <th className="p-3">Vertical</th>
                      <th className="p-3">Views</th>
                      <th className="p-3">Hoje</th>
                      <th className="p-3">7 dias</th>
                      <th className="p-3">IPs únicos</th>
                      <th className="p-3">Último scan</th>
                      <th className="p-3">Redirect</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(linkAnalytics ?? []).map((l) => (
                      <tr key={l.idLink} className="border-t">
                        <td className="p-3">{l.nomeClienteAlvo}</td>
                        <td className="p-3">{l.verticalEscolhida}</td>
                        <td className="p-3 font-bold">{l.visualizacoesRegistradas}</td>
                        <td className="p-3">{l.viewsHoje}</td>
                        <td className="p-3">{l.views7d}</td>
                        <td className="p-3">{l.ipsUnicos}</td>
                        <td className="p-3 text-xs text-slate-500">
                          {l.ultimaVisualizacao
                            ? new Date(l.ultimaVisualizacao).toLocaleString('pt-BR')
                            : '—'}
                        </td>
                        <td className="p-3 text-xs">
                          {l.urlRedirecionamento ? (
                            <span className="text-emerald-700 font-bold">Sim</span>
                          ) : (
                            <span className="text-slate-400">Não</span>
                          )}
                        </td>
                        <td className="p-3">{l.statusAcesso}</td>
                      </tr>
                    ))}
                    {(linkAnalytics ?? []).length === 0 && (
                      <tr>
                        <td colSpan={9} className="p-6 text-center text-sm text-slate-500">
                          Nenhum link com métricas ainda. Crie um link e abra/escaneie o QR para gerar dados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {aba === 'leads' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="p-3">E-mail</th>
                <th className="p-3">Nome</th>
                <th className="p-3">Origem</th>
                <th className="p-3">Data</th>
                <th className="p-3">Status</th>
                <th className="p-3">Ação</th>
              </tr>
            </thead>
            <tbody>
              {(leads ?? []).map((l) => (
                <tr key={l.idLead} className="border-t">
                  <td className="p-3">{l.emailContato}</td>
                  <td className="p-3">{l.nomeCompleto || '—'}</td>
                  <td className="p-3">{l.origemCaptacao}</td>
                  <td className="p-3">{new Date(l.dataCaptacao).toLocaleDateString('pt-BR')}</td>
                  <td className="p-3">
                    {l.foiContactado ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Contactado
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-700">Pendente</span>
                    )}
                  </td>
                  <td className="p-3">
                    {!l.foiContactado && pode('leads.gerenciar') && (
                      <button
                        type="button"
                        disabled={marcandoLeadId === l.idLead}
                        onClick={() => marcarContactado(l.idLead)}
                        className="px-3 py-1.5 rounded-lg bg-[#112038] text-white text-[10px] font-bold disabled:opacity-60"
                      >
                        {marcandoLeadId === l.idLead ? 'Salvando...' : 'Marcar contactado'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {aba === 'documentos' && (
        <div className="space-y-4">
          {pode('documentos.gerenciar') && (
          <form onSubmit={criarDocumento} className="bg-white rounded-2xl border p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#0B1526]">Cadastrar documento (PDF)</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-[10px] uppercase font-bold text-slate-400">Código</span>
                <input
                  value={formDoc.codigoDocumento}
                  onChange={(e) => atualizarFormDoc('codigoDocumento', e.target.value)}
                  className={`${inputClasse} mt-1`}
                  placeholder="ARP-ACME-2024/09"
                  required
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Título</span>
                <input
                  value={formDoc.titulo}
                  onChange={(e) => atualizarFormDoc('titulo', e.target.value)}
                  className={`${inputClasse} mt-1`}
                  required
                />
              </label>
              <label className="block">
                <span className="text-[10px] uppercase font-bold text-slate-400">Categoria</span>
                <select
                  value={formDoc.categoriaDocumento}
                  onChange={(e) => atualizarFormDoc('categoriaDocumento', e.target.value as CategoriaDocumento)}
                  className={`${inputClasse} mt-1`}
                >
                  {CATEGORIAS_DOC.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[10px] uppercase font-bold text-slate-400">Órgão emissor</span>
                <input
                  value={formDoc.orgaoEmissor}
                  onChange={(e) => atualizarFormDoc('orgaoEmissor', e.target.value)}
                  className={`${inputClasse} mt-1`}
                />
              </label>
              <label className="block">
                <span className="text-[10px] uppercase font-bold text-slate-400">Nº processo</span>
                <input
                  value={formDoc.numeroProcesso}
                  onChange={(e) => atualizarFormDoc('numeroProcesso', e.target.value)}
                  className={`${inputClasse} mt-1`}
                />
              </label>
              <label className="block">
                <span className="text-[10px] uppercase font-bold text-slate-400">Contrato / Ata (opcional)</span>
                <input
                  value={formDoc.codigoContratoAta}
                  onChange={(e) => atualizarFormDoc('codigoContratoAta', e.target.value)}
                  className={`${inputClasse} mt-1`}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Arquivo PDF</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => atualizarFormDoc('arquivo', e.target.files?.[0] ?? null)}
                  className={`${inputClasse} mt-1`}
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={salvandoDoc}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C5A059] text-[#0B1526] text-xs font-bold disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" /> {salvandoDoc ? 'Enviando...' : 'Upload e cadastrar'}
            </button>
          </form>
          )}

          <div className="bg-white rounded-2xl border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Título</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3">Órgão</th>
                  <th className="p-3">Tamanho</th>
                </tr>
              </thead>
              <tbody>
                {(documentos ?? []).map((d) => (
                  <tr key={d.idDocumento} className="border-t">
                    <td className="p-3 font-mono text-xs">{d.codigoDocumento}</td>
                    <td className="p-3">{d.titulo}</td>
                    <td className="p-3">{d.categoriaDocumento}</td>
                    <td className="p-3">{d.orgaoEmissor || '—'}</td>
                    <td className="p-3 text-slate-500">{d.tamanhoArquivoMb ? `${d.tamanhoArquivoMb} MB` : '—'}</td>
                  </tr>
                ))}
                {(documentos ?? []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400 text-xs">
                      Nenhum documento cadastrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === 'newsletter' && <NewsletterAdminPanel somenteLeitura={!pode('newsletter.gerenciar')} />}

      {aba === 'usuarios' && pode('usuarios.gerenciar') && <UsuariosAdminPanel />}

      {aba === 'chamados' && (
        <div className="bg-white border border-[#D8D2C4] rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] text-slate-500">
                <tr>
                  <th className="px-3 py-2">Título</th>
                  <th className="px-3 py-2">Solicitante</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Abertura</th>
                </tr>
              </thead>
              <tbody>
                {(chamados ?? []).map((c) => (
                  <tr key={c.idChamado} className="border-t border-[#EEEAE0]">
                    <td className="px-3 py-2 font-semibold text-[#0E1B33]">{c.titulo}</td>
                    <td className="px-3 py-2 text-slate-600">
                      <div>{c.usuario?.nomeCompleto || '—'}</div>
                      <div className="text-[10px] text-slate-400">{c.usuario?.emailInstitucional}</div>
                    </td>
                    <td className="px-3 py-2">{c.statusChamado}</td>
                    <td className="px-3 py-2">
                      {c.dataAbertura ? new Date(c.dataAbertura).toLocaleString('pt-BR') : '—'}
                    </td>
                  </tr>
                ))}
                {(chamados ?? []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-slate-400">
                      Nenhum chamado encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ShellEquipeInterna>
  );
}

export default function AdminPage() {
  return (
    <RequireEquipeInterna titulo="Administração" subtitulo="Equipe Acme" permissao="admin.acessar">
      <AdminConteudo />
    </RequireEquipeInterna>
  );
}
