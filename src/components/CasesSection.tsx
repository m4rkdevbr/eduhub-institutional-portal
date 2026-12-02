import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Building2, 
  Award, 
  ShieldCheck, 
  MapPin, 
  CheckCircle2, 
  ChevronRight, 
  KeyRound,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { casosSucessoData } from '../data/dadosInstitucionais';
import { CasoSucesso } from '../types';
import { conteudoApi, publicoApi, queryKeys } from '../services/api';
import { resolverListaConteudo } from '../helpers/conteudoFallback';
import { obterTokenRecaptcha } from '../helpers/recaptcha';

interface CasesSectionProps {
  aoAbrirAreaRestrita: () => void;
}

export const CasesSection: React.FC<CasesSectionProps> = ({
  aoAbrirAreaRestrita
}) => {
  const [filtroTipo, setFiltroTipo] = useState<'todos' | 'publica' | 'privada'>('todos');
  const [casoModalSelecionado, setCasoModalSelecionado] = useState<CasoSucesso | null>(null);
  const [solicitacaoEnviada, setSolicitacaoEnviada] = useState<boolean>(false);
  const [emailInstitucionalSolicitante, setEmailInstitucionalSolicitante] = useState<string>('');
  const [nomeSolicitante, setNomeSolicitante] = useState<string>('');
  const [enviandoDossie, setEnviandoDossie] = useState(false);

  const { data: casesApi } = useQuery({
    queryKey: queryKeys.cases,
    queryFn: async () => (await conteudoApi.cases()).data.data as CasoSucesso[],
    retry: 1,
  });

  const casosBase = resolverListaConteudo(casesApi, casosSucessoData);

  const casosFiltrados = casosBase.filter(caso => {
    if (filtroTipo === 'todos') return true;
    if (filtroTipo === 'publica') return caso.tipoEntidade === 'publica' || caso.tipoEntidade === 'consorcio';
    if (filtroTipo === 'privada') return caso.tipoEntidade === 'privada';
    return true;
  });

  const enviarSolicitacaoDossie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInstitucionalSolicitante.trim() || !casoModalSelecionado) return;
    setEnviandoDossie(true);
    try {
      const recaptchaToken = await obterTokenRecaptcha('dossie');
      await publicoApi.dossie({
        nomeCliente: nomeSolicitante.trim() || emailInstitucionalSolicitante.split('@')[0],
        emailContato: emailInstitucionalSolicitante.trim(),
        caseInteresse: casoModalSelecionado.clienteNome,
        recaptchaToken,
      });
      setSolicitacaoEnviada(true);
      toast.success('Solicitação de dossiê registrada. Você receberá o PDF por e-mail.');
    } catch {
      toast.error('Não foi possível solicitar o dossiê. Tente novamente.');
    } finally {
      setEnviandoDossie(false);
    }
  };

  return (
    <section id="casesSecao" className="py-20 bg-[#F6F4EE] text-[#112038] border-b border-[#E2DDD3] relative overflow-hidden">
      <div id="containerCasesInstitucionais" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Cabeçalho com Filtros de Categoria */}
        <div id="cabecalhoSecaoCases" className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E0DBD0]">
          <div className="max-w-3xl">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-xs font-bold text-[#8C6B23] uppercase tracking-wider mb-3">
              <Award className="w-3.5 h-3.5 text-[#8C6B23]" />
              <span>Autoridade Técnica & Histórico de Entrega Acme</span>
            </div>

            <h2 id="tituloPrincipalCases" className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B1526] tracking-tight leading-tight">
              Atuação Institucional em Redes Públicas e Privadas
            </h2>

            <p id="subtituloCases" className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              Em respeito às diretrizes de sigilo administrativo e discrição institucional, apresentamos um panorama contido de projetos estratégicos em execução, preservando dados nominais e termos de sigilo.
            </p>
          </div>

          {/* Filtros em Pílulas */}
          <div className="flex items-center space-x-2 bg-white p-1.5 rounded-2xl border border-[#DCD6C9] self-start lg:self-auto shadow-xs">
            <button
              onClick={() => setFiltroTipo('todos')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filtroTipo === 'todos'
                  ? 'bg-[#112038] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1526]'
              }`}
            >
              Todos os Cases
            </button>
            <button
              onClick={() => setFiltroTipo('publica')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filtroTipo === 'publica'
                  ? 'bg-[#112038] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1526]'
              }`}
            >
              Gestão Pública
            </button>
            <button
              onClick={() => setFiltroTipo('privada')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filtroTipo === 'privada'
                  ? 'bg-[#112038] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1526]'
              }`}
            >
              Rede Privada
            </button>
          </div>
        </div>

        {/* Grade de Cases com Fotos e Design System Elegante */}
        <div id="gradeCardsCases" className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {casosFiltrados.map((caso) => {
            const ehMunicipioExemplo = caso.idCaso === 'casoMunicipioExemploMg';

            return (
              <div
                key={caso.idCaso}
                id={`cardCaso${caso.idCaso}`}
                className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition-all group ${
                  ehMunicipioExemplo 
                    ? 'bg-gradient-to-b from-[#112038] to-[#0B1526] text-white border-[#C5A059]/40 shadow-2xl ring-1 ring-[#C5A059]/30' 
                    : 'bg-white text-slate-800 border-[#E2DDD3] shadow-md hover:border-[#C5A059]/60 hover:shadow-xl'
                }`}
              >
                <div>
                  {/* Foto Ilustrativa Populada do Caso */}
                  <div className="relative aspect-video overflow-hidden border-b border-inherit">
                    <img
                      src={caso.imagemCapaUrl || 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80'}
                      alt={caso.clienteNome}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className={`absolute inset-0 ${ehMunicipioExemplo ? 'bg-gradient-to-t from-[#112038] via-transparent to-transparent' : 'bg-gradient-to-t from-white/90 via-transparent to-transparent'}`} />
                    
                    {/* Badge Flutuante de Categoria */}
                    <div className="absolute top-3 left-3 flex items-center space-x-2">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md ${
                        ehMunicipioExemplo 
                          ? 'bg-[#C5A059]/90 text-[#0B1526]' 
                          : 'bg-[#112038]/85 text-[#D4AF37] border border-[#C5A059]/30'
                      }`}>
                        <Building2 className="w-3 h-3" />
                        <span>{caso.tipoEntidade === 'publica' ? 'Gestão Municipal' : caso.tipoEntidade === 'privada' ? 'Rede Privada' : 'Consórcio'}</span>
                      </span>
                    </div>

                    <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-md">
                      Desde {caso.anoInicio}
                    </span>
                  </div>

                  <div className="p-6">
                    {/* Localização e Nome */}
                    <div className="flex items-center space-x-1 text-xs font-semibold text-[#C5A059] mb-1">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{caso.localizacao}</span>
                    </div>

                    <h3 className={`text-lg font-bold tracking-tight leading-snug ${
                      ehMunicipioExemplo ? 'text-white' : 'text-[#0B1526]'
                    }`}>
                      {caso.clienteNome}
                    </h3>

                    {/* Escopo Técnico */}
                    <p className={`mt-3 text-xs leading-relaxed ${
                      ehMunicipioExemplo ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {caso.escopoGeral}
                    </p>

                    {/* Box de Resultado Observado com Destaque Dourado */}
                    <div className={`mt-4 p-3.5 rounded-2xl border text-xs leading-relaxed ${
                      ehMunicipioExemplo 
                        ? 'bg-[#070D18]/90 border-[#C5A059]/25 text-slate-200' 
                        : 'bg-[#FAF8F3] border-[#E8E3D9] text-slate-700'
                    }`}>
                      <div className="flex items-center space-x-1.5 font-bold text-[10px] uppercase tracking-wider mb-1 text-[#C5A059]">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Impacto Auditado:</span>
                      </div>
                      <p className="font-semibold text-[11px] leading-tight">
                        {caso.destaqueMetrico}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Rodapé do Card */}
                <div className={`px-6 py-4 border-t flex items-center justify-between ${
                  ehMunicipioExemplo ? 'border-[#1E365D]' : 'border-slate-100'
                }`}>
                  <div className="text-[11px] font-medium opacity-75">
                    {caso.modalidadeContratacao}
                  </div>

                  <button
                    id={`botaoDetalhesCaso${caso.idCaso}`}
                    onClick={() => setCasoModalSelecionado(caso)}
                    className={`inline-flex items-center space-x-1 text-xs font-bold transition-colors cursor-pointer ${
                      ehMunicipioExemplo ? 'text-[#D4AF37] hover:text-white' : 'text-[#8C6B23] hover:text-[#0B1526]'
                    }`}
                  >
                    <span>Ver Dossiê</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Protocolo de Sigilo e Solicitação Formal de Dossiê */}
        <div id="blocoProtocoloSigiloCases" className="mt-12 bg-white border border-[#E0DBD0] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-start space-x-4 max-w-2xl">
            <div className="w-12 h-12 rounded-2xl bg-[#112038] text-white flex items-center justify-center flex-shrink-0 mt-0.5 border border-[#C5A059]/40 shadow-md">
              <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#0B1526]">
                Política Institucional de Discrição e Proteção de Dados Públicos
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Relatórios detalhados de evolução de proficiência, dados nominais de alunos e termos financeiros estão restritos a gestores formalmente credenciados com senha na Área Restrita ou sob Termo de Confidencialidade (NDA).
              </p>
            </div>
          </div>

          <button
            id="botaoAcessarRelatoriosRestritos"
            onClick={aoAbrirAreaRestrita}
            className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-xl bg-[#112038] hover:bg-[#1A2F4E] border border-[#C5A059]/40 text-[#D4AF37] hover:text-white font-bold text-xs shadow-md transition-all flex-shrink-0 cursor-pointer active:scale-98"
          >
            <KeyRound className="w-4 h-4 text-[#D4AF37]" />
            <span>Acessar Dossiês com Credencial</span>
          </button>
        </div>

      </div>

      {/* Modal Informativo de Caso com Visual Elegante */}
      {casoModalSelecionado && (
        <div id="modalDetalheCasoFundo" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div id="modalDetalheCasoCard" className="bg-[#112038] text-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#C5A059]/40 shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-[#1E365D]">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#C5A059]/20 flex items-center justify-center text-[#D4AF37]">
                  <Building2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-white">{casoModalSelecionado.clienteNome}</h3>
              </div>
              <button
                id="botaoFecharModalCaso"
                onClick={() => {
                  setCasoModalSelecionado(null);
                  setSolicitacaoEnviada(false);
                  setEmailInstitucionalSolicitante('');
                  setNomeSolicitante('');
                }}
                className="text-slate-400 hover:text-white text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-slate-300">
              <p><strong className="text-white">Localização:</strong> {casoModalSelecionado.localizacao}</p>
              <p><strong className="text-white">Modalidade de Contratação:</strong> {casoModalSelecionado.modalidadeContratacao}</p>
              <p><strong className="text-white">Escopo Técnico:</strong> {casoModalSelecionado.escopoGeral}</p>
              <p><strong className="text-white">Síntese de Entrega:</strong> {casoModalSelecionado.descricaoContida}</p>
              <div className="p-3.5 bg-[#0B1526] rounded-2xl border border-[#C5A059]/30 text-white">
                <span className="font-bold text-[#D4AF37] block mb-1">Métrica Consolidada:</span>
                {casoModalSelecionado.destaqueMetrico}
              </div>
            </div>

            {/* Formulário de solicitação de dossiê completo */}
            <div className="mt-6 pt-4 border-t border-[#1E365D]">
              {solicitacaoEnviada ? (
                <div className="p-3.5 bg-emerald-950/90 border border-emerald-500/40 rounded-2xl text-emerald-200 text-xs flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Solicitação registrada. O dossiê técnico com laudos e certidões será enviado ao seu e-mail institucional.</span>
                </div>
              ) : (
                <form onSubmit={enviarSolicitacaoDossie} className="space-y-2">
                  <label htmlFor="campoEmailSolicitante" className="block text-[11px] font-semibold text-slate-300">
                    Solicitar Relatório Técnico Completo (Apenas E-mails Institucionais / @gov.br):
                  </label>
                  <input
                    type="text"
                    id="campoNomeSolicitante"
                    required
                    minLength={2}
                    placeholder="Nome do solicitante"
                    value={nomeSolicitante}
                    onChange={(e) => setNomeSolicitante(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#0B1526] border border-[#2A476F] rounded-xl text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="email"
                      id="campoEmailSolicitante"
                      required
                      placeholder="seu.nome@orgao.gov.br"
                      value={emailInstitucionalSolicitante}
                      onChange={(e) => setEmailInstitucionalSolicitante(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 bg-[#0B1526] border border-[#2A476F] rounded-xl text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                    <button
                      type="submit"
                      id="botaoEnviarSolicitacaoDossie"
                      disabled={enviandoDossie}
                      className="px-4 py-2.5 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0B1526] rounded-xl text-xs font-bold shadow-sm cursor-pointer active:scale-95 disabled:opacity-60"
                    >
                      {enviandoDossie ? 'Enviando...' : 'Solicitar'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
