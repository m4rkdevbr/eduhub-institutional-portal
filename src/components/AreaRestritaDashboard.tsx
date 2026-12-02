import React, { useState, useMemo } from 'react';
import { 
  Lock, 
  User, 
  KeyRound, 
  Building2, 
  Bell, 
  FileText, 
  Download, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  ShieldCheck, 
  GraduationCap, 
  BarChart3, 
  HelpCircle, 
  LogOut, 
  Layers, 
  ExternalLink, 
  Clock, 
  Sparkles, 
  Filter, 
  Check, 
  Send,
} from 'lucide-react';
import { LogoMarca } from './LogoMarca';
import { DocumentoRestrito, NotificacaoPainel } from '../types';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { restritoApi, queryKeys } from '../services/api';
import { toast } from 'sonner';
import { ContatoInstitucionalForm } from './RestritaExtras';

interface AreaRestritaDashboardProps {
  aoVoltarParaSitePublico: () => void;
  abaInicial?: 'visaoGeral' | 'repositorioAtas' | 'evidenciasSaeb' | 'suporteChamados' | 'contatoInstitucional';
}

export const AreaRestritaDashboard: React.FC<AreaRestritaDashboardProps> = ({
  aoVoltarParaSitePublico,
  abaInicial = 'visaoGeral',
}) => {
  const { usuario: usuarioLogado, logout } = useAuth();
  const queryClient = useQueryClient();

  const [abaAtivaPainel, setAbaAtivaPainel] = useState<
    'visaoGeral' | 'repositorioAtas' | 'evidenciasSaeb' | 'suporteChamados' | 'contatoInstitucional'
  >(abaInicial);
  const [termoBuscaDocumento, setTermoBuscaDocumento] = useState<string>('');
  const [filtroCategoriaDoc, setFiltroCategoriaDoc] = useState<string>('todos');
  const [filtroUrgenciaNotif, setFiltroUrgenciaNotif] = useState<'todas' | 'alta' | 'media'>('todas');
  const [documentoBaixadoMensagem, setDocumentoBaixadoMensagem] = useState<string>('');

  const { data: documentosApi } = useQuery({
    queryKey: queryKeys.documentos,
    queryFn: async () => (await restritoApi.documentos()).data.data as DocumentoRestrito[],
    enabled: !!usuarioLogado && (abaAtivaPainel === 'repositorioAtas' || abaAtivaPainel === 'visaoGeral' || abaAtivaPainel === 'evidenciasSaeb'),
  });

  const { data: resumoPortal } = useQuery({
    queryKey: queryKeys.restritoResumo,
    queryFn: async () => (await restritoApi.resumo()).data.data as {
      orgaoVinculado?: string;
      codigoContratoAta?: string;
      totalDocumentos: number;
      documentosPorCategoria: Record<string, number>;
      notificacoesNaoLidas: number;
      chamadosAbertos: number;
      totalChamados: number;
      documentosRecentes: Array<{
        idDocumento: string;
        codigoDocumento: string;
        titulo: string;
        categoriaDocumento: string;
        statusVigencia: string;
      }>;
    },
    enabled: !!usuarioLogado && (abaAtivaPainel === 'visaoGeral' || abaAtivaPainel === 'evidenciasSaeb'),
  });

  const { data: notificacoesApi } = useQuery({
    queryKey: queryKeys.notificacoes,
    queryFn: async () => (await restritoApi.notificacoes()).data.data as NotificacaoPainel[],
    enabled: !!usuarioLogado,
  });

  const [enviandoDossieRestrito, setEnviandoDossieRestrito] = useState(false);

  const listaNotificacoes = notificacoesApi ?? [];
  const documentosRestritos = documentosApi ?? [];

  const documentosFiltrados = useMemo(() => {
    return documentosRestritos.filter((doc) => {
      const termo = termoBuscaDocumento.trim().toLowerCase();
      const bateBusca =
        !termo ||
        doc.titulo.toLowerCase().includes(termo) ||
        doc.codigoDocumento.toLowerCase().includes(termo) ||
        doc.numeroProcesso?.toLowerCase().includes(termo);
      const bateCategoria = filtroCategoriaDoc === 'todos' || doc.categoriaDocumento === filtroCategoriaDoc;
      return bateBusca && bateCategoria;
    });
  }, [documentosRestritos, termoBuscaDocumento, filtroCategoriaDoc]);

  const notificacoesFiltradas = useMemo(() => {
    return listaNotificacoes.filter((n) => {
      if (filtroUrgenciaNotif === 'todas') return true;
      return n.nivelUrgencia === filtroUrgenciaNotif;
    });
  }, [listaNotificacoes, filtroUrgenciaNotif]);

  // Estados para Novo Chamado de Suporte
  const [tituloChamadoNovo, setTituloChamadoNovo] = useState<string>('');
  const [descricaoChamadoNovo, setDescricaoChamadoNovo] = useState<string>('');
  const [chamadoEnviadoSucesso, setChamadoEnviadoSucesso] = useState<boolean>(false);

  if (!usuarioLogado) return null;

  const marcarNotificacaoComoLida = async (idNotificacao: string) => {
    await restritoApi.marcarNotificacaoLida(idNotificacao);
    queryClient.invalidateQueries({ queryKey: queryKeys.notificacoes });
  };

  const marcarTodasNotificacoesComoLidas = async () => {
    for (const notif of listaNotificacoes.filter((n) => !n.foiLida)) {
      await restritoApi.marcarNotificacaoLida(notif.idNotificacao);
    }
    queryClient.invalidateQueries({ queryKey: queryKeys.notificacoes });
  };

  const baixarDocumento = async (doc: DocumentoRestrito) => {
    try {
      const res = await restritoApi.downloadDocumento(doc.idDocumento);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${doc.codigoDocumento}.pdf`;
      a.click();
      setDocumentoBaixadoMensagem(`Download concluído: ${doc.titulo}`);
      setTimeout(() => setDocumentoBaixadoMensagem(''), 4000);
    } catch {
      toast.error('Erro ao baixar documento');
    }
  };

  const emitirDossieRestrito = async () => {
    setEnviandoDossieRestrito(true);
    try {
      await restritoApi.solicitarDossie({
        caseInteresse: resumoPortal?.codigoContratoAta || usuarioLogado.orgaoVinculado,
        mensagem: 'Solicitação de dossiê de prestação de contas via painel restrito.',
      });
      setDocumentoBaixadoMensagem('Dossiê gerado e enviado ao seu e-mail institucional.');
      toast.success('Dossiê enviado por e-mail.');
      setTimeout(() => setDocumentoBaixadoMensagem(''), 5000);
    } catch {
      toast.error('Não foi possível emitir o dossiê.');
    } finally {
      setEnviandoDossieRestrito(false);
    }
  };

  const submeterNovoChamado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tituloChamadoNovo.trim() && descricaoChamadoNovo.trim()) {
      try {
        await restritoApi.criarChamado({ titulo: tituloChamadoNovo, descricao: descricaoChamadoNovo });
        setChamadoEnviadoSucesso(true);
        setTituloChamadoNovo('');
        setDescricaoChamadoNovo('');
        toast.success('Chamado aberto com sucesso');
        setTimeout(() => setChamadoEnviadoSucesso(false), 5000);
      } catch {
        toast.error('Erro ao abrir chamado');
      }
    }
  };

  const totalNaoLidas = listaNotificacoes.filter(n => !n.foiLida).length;

  // Painel autenticado (acessado via /restrito)
  return (
    <section id="areaRestritaDashboardPrincipal" className="bg-[#FAF9F6] text-[#132A4A] min-h-screen border-b border-[#E2DDD3]">
      
      {/* Topo do Painel Autenticado */}
      <div id="topoBarraPainelAutenticado" className="bg-[#112038] text-white px-4 sm:px-8 py-4 border-b border-[#C5A059]/30">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center space-x-4">
            <LogoMarca variant="horizontal" theme="dark" size="sm" />
            <div className="hidden sm:block h-6 w-px bg-white/20"></div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Painel de Gestão & Repositório Técnico
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C5A059]/20 text-[#D4AF37] border border-[#C5A059]/40">
                  Ambiente Ativo
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {usuarioLogado.orgaoVinculado} • <strong>Contrato/Ata:</strong> {usuarioLogado.codigoContratoAta}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-white block leading-tight">
                {usuarioLogado.nomeCompleto}
              </span>
              <span className="text-[10px] text-slate-400 block leading-tight">
                {usuarioLogado.cargoFuncao}
              </span>
            </div>

            <button
              id="botaoDesconectarSessao"
              onClick={() => logout()}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#162846] hover:bg-red-950 text-slate-300 hover:text-red-300 border border-[#C5A059]/30 text-xs font-medium transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>

        </div>
      </div>

      {/* Toast de Download de Documento */}
      {documentoBaixadoMensagem && (
        <div id="toastDownloadSucesso" className="fixed top-24 right-8 z-50 bg-[#112038] border border-[#C5A059] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-[#D4AF37] flex-shrink-0" />
          <span className="text-xs font-medium">{documentoBaixadoMensagem}</span>
        </div>
      )}

      {/* Grid Principal: Área de Trabalho (Esquerda/Centro) + BARRA LATERAL FIXA DE NOTIFICAÇÕES (Direita) */}
      <div id="gridAreaTrabalhoComNotificacoesFixas" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUNA ESQUERDA & CENTRO (8 colunas em telas grandes): Módulos e Abas do Painel */}
          <div id="colunaPrincipalModulosPainel" className="lg:col-span-8 space-y-6">
            
            {/* Navegação por Abas do Painel */}
            <div id="abasNavegacaoPainel" className="bg-white border border-[#D8D2C4] rounded-2xl p-2 flex flex-wrap gap-1 shadow-sm">
              {[
                { idAba: 'visaoGeral', label: 'Visão Geral & Indicadores', icone: BarChart3 },
                { idAba: 'repositorioAtas', label: 'Repositório de Atas & TRs', icone: FileText },
                { idAba: 'evidenciasSaeb', label: 'Evidências & Equidade', icone: GraduationCap },
                { idAba: 'suporteChamados', label: 'Suporte Dedicado', icone: HelpCircle },
                { idAba: 'contatoInstitucional', label: 'Contato Institucional', icone: Send },
              ].map((aba) => {
                const IconeAba = aba.icone;
                const ehAtiva = abaAtivaPainel === aba.idAba;

                return (
                  <button
                    key={aba.idAba}
                    id={`botaoAba${aba.idAba}`}
                    onClick={() => setAbaAtivaPainel(aba.idAba as any)}
                    className={`flex-1 min-w-[130px] px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                      ehAtiva
                        ? 'bg-[#112038] text-white shadow-md border border-[#C5A059]'
                        : 'text-slate-600 hover:bg-[#FAF9F6] hover:text-[#0E1B33]'
                    }`}
                  >
                    <IconeAba className={`w-3.5 h-3.5 ${ehAtiva ? 'text-[#D4AF37]' : 'text-slate-400'}`} />
                    <span className="whitespace-nowrap">{aba.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ABA 1: VISÃO GERAL & INDICADORES DA REDE */}
            {abaAtivaPainel === 'visaoGeral' && (
              <div id="conteudoAbaVisaoGeral" className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-[#D8D2C4] shadow-sm">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Documentos disponíveis</span>
                    <span className="text-2xl font-extrabold text-[#0E1B33] mt-1 block">{resumoPortal?.totalDocumentos ?? '—'}</span>
                    <span className="text-[11px] text-slate-500 font-medium mt-1">Repositório do contrato</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-[#D8D2C4] shadow-sm">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Notificações abertas</span>
                    <span className="text-2xl font-extrabold text-[#0E1B33] mt-1 block">{resumoPortal?.notificacoesNaoLidas ?? totalNaoLidas}</span>
                    <span className="text-[11px] text-emerald-700 font-semibold mt-1">Alertas não lidos</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-[#D8D2C4] shadow-sm">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Chamados abertos</span>
                    <span className="text-2xl font-extrabold text-[#8C6B23] mt-1 block">{resumoPortal?.chamadosAbertos ?? '—'}</span>
                    <span className="text-[11px] text-slate-500 font-medium mt-1">Total histórico: {resumoPortal?.totalChamados ?? 0}</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-[#D8D2C4] shadow-sm">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Contrato / Ata</span>
                    <span className="text-lg font-extrabold text-[#0E1B33] mt-1 block truncate" title={resumoPortal?.codigoContratoAta || ''}>
                      {resumoPortal?.codigoContratoAta || '—'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium mt-1 truncate block">{resumoPortal?.orgaoVinculado || usuarioLogado.orgaoVinculado}</span>
                  </div>
                </div>

                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D8D2C4] shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE6DC]">
                    <div>
                      <h3 className="text-base font-bold text-[#0E1B33]">Status operacional do portal</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Indicadores calculados a partir dos documentos, notificações e chamados da sua conta.
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-[#8C6B23] text-xs font-bold self-start sm:self-auto">
                      Dados em tempo real
                    </span>
                  </div>

                  <div className="mt-6 space-y-3">
                    {(resumoPortal?.documentosRecentes ?? []).length === 0 ? (
                      <p className="text-xs text-slate-500">Nenhum documento recente disponível para este contrato.</p>
                    ) : (
                      (resumoPortal?.documentosRecentes ?? []).map((doc) => (
                        <div key={doc.idDocumento} className="flex items-center justify-between p-3 bg-[#FAF9F6] rounded-xl border border-[#E5E0D6] text-xs gap-3">
                          <div className="min-w-0">
                            <span className="font-bold text-[#0E1B33] block truncate">{doc.titulo}</span>
                            <span className="text-slate-500 text-[11px]">{doc.codigoDocumento} · {doc.categoriaDocumento}</span>
                          </div>
                          <span className="font-semibold text-emerald-700 shrink-0">{doc.statusVigencia}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ABA 2: REPOSITÓRIO DE ATAS, TERMOS DE REFERÊNCIA E PARECERES */}
            {abaAtivaPainel === 'repositorioAtas' && (
              <div id="conteudoAbaRepositorioAtas" className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D8D2C4] shadow-sm space-y-6 animate-fadeIn">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0E1B33]">
                      Repositório Oficial de Atas e Minutas Jurídicas
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Documentos com autenticidade digital e conformidade garantida sob a Lei nº 14.133/2021.
                    </p>
                  </div>

                  {/* Filtro por Categoria */}
                  <select
                    value={filtroCategoriaDoc}
                    onChange={(e) => setFiltroCategoriaDoc(e.target.value)}
                    className="px-3 py-1.5 bg-[#FAF9F6] border border-[#D8D2C4] rounded-xl text-xs text-[#0E1B33] focus:outline-none focus:border-[#C5A059]"
                  >
                    <option value="todos">Todos os Tipos de Documentos</option>
                    <option value="ataPreco">Atas de Registro de Preços (ARP)</option>
                    <option value="termoReferencia">Minutas de Termo de Referência</option>
                    <option value="parecerJuridico">Pareceres Jurídicos</option>
                    <option value="relatorioImpacto">Relatórios de Impacto</option>
                  </select>
                </div>

                {/* Campo de Busca de Documento */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar por código (ex: ARP-ACM), título ou processo..."
                    value={termoBuscaDocumento}
                    onChange={(e) => setTermoBuscaDocumento(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#D8D2C4] rounded-xl text-xs text-[#0E1B33] focus:outline-none focus:border-[#C5A059]"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>

                {/* Lista de Documentos Disponíveis */}
                <div className="space-y-3">
                  {documentosFiltrados.map((doc) => (
                    <div
                      key={doc.idDocumento}
                      id={`itemDocumento${doc.idDocumento}`}
                      className="p-4 rounded-xl border border-[#E5E0D6] bg-[#FAF9F6] hover:bg-white hover:border-[#C5A059]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start space-x-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#112038] text-[#D4AF37] border border-[#C5A059]/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <FileText className="w-5 h-5 text-[#D4AF37]" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-[11px] font-mono font-bold text-[#8C6B23] bg-[#C5A059]/15 px-2 py-0.5 rounded-md">
                              {doc.codigoDocumento}
                            </span>
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded uppercase">
                              {doc.statusVigencia}
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-bold text-[#0E1B33] mt-1 leading-snug">
                            {doc.titulo}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {doc.orgaoEmissor} • {doc.numeroProcesso} • {doc.tamanhoArquivoMb}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 self-end sm:self-center flex-shrink-0">
                        <button
                          type="button"
                          id={`botaoBaixarDoc${doc.idDocumento}`}
                          onClick={() => baixarDocumento(doc)}
                          className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#0E1B33] rounded-xl text-xs font-bold shadow-sm transition-all"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Baixar {doc.formatoExtensao.toUpperCase()}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* ABA 3: EVIDÊNCIAS & EQUIDADE SAEB */}
            {abaAtivaPainel === 'evidenciasSaeb' && (
              <div id="conteudoAbaEvidencias" className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D8D2C4] shadow-sm space-y-6 animate-fadeIn">
                <div>
                  <h3 className="text-base font-bold text-[#0E1B33]">
                    Evidências e relatórios do contrato
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Documentos de impacto e pareceres publicados para o seu órgão — sem indicadores fictícios.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(resumoPortal?.documentosPorCategoria ?? {}).map(([categoria, qtd]) => (
                    <div key={categoria} className="p-4 bg-[#FAF9F6] border border-[#E5E0D6] rounded-xl">
                      <span className="text-xs font-bold text-[#0E1B33] uppercase tracking-wider block mb-1">{categoria}</span>
                      <span className="text-2xl font-extrabold text-[#8C6B23]">{qtd}</span>
                      <span className="text-[11px] text-slate-500 block mt-1">arquivo(s) disponíveis</span>
                    </div>
                  ))}
                  {Object.keys(resumoPortal?.documentosPorCategoria ?? {}).length === 0 && (
                    <p className="text-xs text-slate-500 md:col-span-2">Nenhuma categoria de documento encontrada.</p>
                  )}
                </div>

                <div className="space-y-3">
                  {documentosRestritos
                    .filter((d) => d.categoriaDocumento === 'relatorioImpacto' || d.categoriaDocumento === 'parecerJuridico')
                    .map((doc) => (
                      <div key={doc.idDocumento} className="p-4 rounded-xl border border-[#E5E0D6] bg-[#FAF9F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#0E1B33]">{doc.titulo}</p>
                          <p className="text-[11px] text-slate-500">{doc.codigoDocumento}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => baixarDocumento(doc)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0E1B33] rounded-xl text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5" /> Baixar
                        </button>
                      </div>
                    ))}
                </div>

                <div className="p-4 bg-[#112038] text-white rounded-xl border border-[#C5A059]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
                    <div>
                      <span className="text-xs font-bold block">Dossiê de Prestação de Contas</span>
                      <span className="text-[11px] text-slate-300">Gera PDF e envia ao e-mail institucional da conta logada</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={enviandoDossieRestrito}
                    onClick={emitirDossieRestrito}
                    className="px-3.5 py-2 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0E1B33] rounded-xl text-xs font-bold disabled:opacity-60"
                  >
                    {enviandoDossieRestrito ? 'Gerando...' : 'Emitir Dossiê'}
                  </button>
                </div>
              </div>
            )}

            {/* ABA 4: SUPORTE TÉCNICO E PEDAGÓGICO DEDICADO */}
            {abaAtivaPainel === 'suporteChamados' && (
              <div id="conteudoAbaSuporte" className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D8D2C4] shadow-sm space-y-6 animate-fadeIn">
                <div>
                  <h3 className="text-base font-bold text-[#0E1B33]">
                    Central de Atendimento Técnico e Consultoria Pedagógica
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Canal direto com a equipe técnica da Acme com SLA de resposta garantido em contrato de até 4 horas úteis.
                  </p>
                </div>

                <form onSubmit={submeterNovoChamado} className="space-y-4 bg-[#FAF9F6] p-5 rounded-xl border border-[#E5E0D6]">
                  <h4 className="text-xs font-bold text-[#0E1B33] uppercase tracking-wider">
                    Abrir Novo Protocolo de Suporte / Solicitação
                  </h4>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Título da Demanda / Assunto:</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Dúvida na importação de notas do Saeb ou Ajuste de PDI..."
                      value={tituloChamadoNovo}
                      onChange={(e) => setTituloChamadoNovo(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D8D2C4] rounded-xl text-xs text-[#0E1B33] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Detalhamento Técnico:</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Descreva a necessidade da sua unidade ou secretaria..."
                      value={descricaoChamadoNovo}
                      onChange={(e) => setDescricaoChamadoNovo(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D8D2C4] rounded-xl text-xs text-[#0E1B33] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <button
                    type="submit"
                    id="botaoEnviarChamadoSuporte"
                    className="px-4 py-2.5 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#C5A059] text-[#0E1B33] rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Registrar Chamado Técnico</span>
                  </button>

                  {chamadoEnviadoSucesso && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Chamado registrado com sucesso. Protocolo #ACM-2026-9912 gerado.</span>
                    </div>
                  )}
                </form>
              </div>
            )}

            {abaAtivaPainel === 'contatoInstitucional' && <ContatoInstitucionalForm />}


          </div>

          {/* COLUNA DIREITA (4 colunas): BARRA LATERAL FIXA E PERMANENTE DE NOTIFICAÇÕES (MANDATÓRIO PELAS DIRETRIZES DO PROMPT) */}
          <aside id="barraLateralNotificacoesFixa" className="lg:col-span-4 bg-white border border-[#D8D2C4] rounded-2xl p-5 sm:p-6 shadow-sm sticky top-28">
            
            {/* Cabeçalho da Barra Fixa de Notificações */}
            <div id="topoNotificacoesLateral" className="pb-4 border-b border-[#EAE6DC]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-[#112038] text-[#D4AF37] border border-[#C5A059]/30 flex items-center justify-center">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0E1B33] tracking-tight">
                      Alertas & Notificações
                    </h3>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Painel Lateral Permanente
                    </span>
                  </div>
                </div>

                {totalNaoLidas > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C5A059] text-[#0E1B33]">
                    {totalNaoLidas} pendentes
                  </span>
                )}
              </div>

              {/* Filtros e Ação de Marcar Todas */}
              <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    id="botaoFiltroNotifTodas"
                    onClick={() => setFiltroUrgenciaNotif('todas')}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      filtroUrgenciaNotif === 'todas' ? 'bg-[#112038] text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Todas
                  </button>
                  <button
                    type="button"
                    id="botaoFiltroNotifAlta"
                    onClick={() => setFiltroUrgenciaNotif('alta')}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      filtroUrgenciaNotif === 'alta' ? 'bg-red-700 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Alta Urgência
                  </button>
                </div>

                <button
                  type="button"
                  id="botaoMarcarTodasLidas"
                  onClick={marcarTodasNotificacoesComoLidas}
                  className="text-[11px] text-[#8C6B23] hover:underline font-medium"
                >
                  Marcar Lidas
                </button>
              </div>
            </div>

            {/* Lista Permanente de Notificações Fixas */}
            <div id="listaItensNotificacoesFixas" className="mt-4 space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {notificacoesFiltradas.map((notif) => {
                const ehAlta = notif.nivelUrgencia === 'alta';
                const ehMedia = notif.nivelUrgencia === 'media';

                return (
                  <div
                    key={notif.idNotificacao}
                    id={`cardNotificacao${notif.idNotificacao}`}
                    onClick={() => marcarNotificacaoComoLida(notif.idNotificacao)}
                    className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer ${
                      !notif.foiLida
                        ? 'bg-[#FAF9F6] border-[#C5A059]/40 shadow-xs'
                        : 'bg-white border-[#EAE6DC] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                        ehAlta 
                          ? 'bg-red-100 text-red-800' 
                          : ehMedia 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-[#C5A059]/15 text-[#8C6B23]'
                      }`}>
                        {ehAlta && <AlertTriangle className="w-2.5 h-2.5" />}
                        <span>{notif.categoriaAlerta}</span>
                      </span>

                      <span className="text-[10px] text-slate-400">
                        {notif.horarioRegistro}
                      </span>
                    </div>

                    <h4 className="font-bold text-[#0E1B33] leading-snug mt-1">
                      {notif.titulo}
                    </h4>

                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      {notif.mensagem}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                      <span className="font-mono">{notif.codigoProtocolo}</span>
                      {!notif.foiLida ? (
                        <span className="text-[#8C6B23] font-semibold flex items-center space-x-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
                          <span>Não lida</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">Lida</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rodapé Informativo da Barra Lateral */}
            <div className="mt-6 pt-4 border-t border-[#EAE6DC] text-[11px] text-slate-500 text-center">
              <span className="font-semibold text-[#0E1B33] block">Segurança de Auditoria</span>
              Logs registrados em conformidade com a LGPD e Lei de Acesso à Informação.
            </div>

          </aside>

        </div>
      </div>

    </section>
  );
};
