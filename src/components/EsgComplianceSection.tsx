import React, { useState } from 'react';
import { toast } from 'sonner';
import { TRAJETORIA_INSTITUCIONAL } from '../constants/trajetoriaInstitucional';
import {
  ShieldCheck, 
  Leaf, 
  Users2, 
  Scale, 
  FileCheck2, 
  Lock, 
  CheckCircle2,
  Award,
} from 'lucide-react';
import { publicoApi } from '../services/api';
import { obterTokenRecaptcha } from '../helpers/recaptcha';

export const EsgComplianceSection: React.FC = () => {
  const [solicitacaoCertidaoAberta, setSolicitacaoCertidaoAberta] = useState<boolean>(false);
  const [emailDpo, setEmailDpo] = useState<string>('');
  const [nomeDpo, setNomeDpo] = useState<string>('');
  const [sucessoDpo, setSucessoDpo] = useState<boolean>(false);
  const [enviando, setEnviando] = useState(false);

  const handleSubmitDpo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailDpo.trim()) return;
    setEnviando(true);
    try {
      const recaptchaToken = await obterTokenRecaptcha('esg_certidoes');
      await publicoApi.contato({
        nomeRemetente: nomeDpo.trim() || emailDpo.split('@')[0],
        emailRemetente: emailDpo.trim(),
        assunto: 'Solicitação de pacote de certidões ESG/CND',
        mensagem:
          'Solicito o envio do pacote digital unificado de certidões (CND Federal, CNDT, FGTS e Laudo LGPD) para análise institucional.',
        recaptchaToken,
      });
      setSucessoDpo(true);
      toast.success('Solicitação registrada. O pacote será enviado ao e-mail informado.');
      setTimeout(() => {
        setSucessoDpo(false);
        setSolicitacaoCertidaoAberta(false);
        setEmailDpo('');
        setNomeDpo('');
      }, 3500);
    } catch {
      toast.error('Não foi possível enviar a solicitação. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section id="esgComplianceSecao" className="py-20 bg-[#F4F1EA] text-[#112038] border-b border-[#E2DDD3] relative overflow-hidden">
      <div id="containerEsgCompliance" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Cabeçalho da Seção */}
        <div id="cabecalhoSecaoEsg" className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-xs font-bold text-[#8C6B23] uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8C6B23]" />
            <span>Pacto de Integridade e Rigor Normativo</span>
          </div>

          <h2 id="tituloPrincipalEsg" className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B1526] tracking-tight leading-tight">
            ESG, Conformidade Legal, LGPD e Proteção ao ECA Digital
          </h2>

          <p id="subtituloEsg" className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Critérios inegociáveis para a celebração de contratos públicos e parcerias com grandes redes. A Acme Educação opera sob protocolos estritos de governança, integridade de dados e sustentabilidade operacional.
          </p>
        </div>

        {/* Grade dos 4 Pilares ESG e Conformidade */}
        <div id="gradeQuatroPilaresEsg" className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Pilar 1: LGPD & ECA Digital */}
          <div id="cardEcaDigitalLgpd" className="bg-white/90 backdrop-blur-md border border-[#E2DDD3] rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-[#C5A059]/60 hover:shadow-lg transition-all group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#112038] border border-[#C5A059]/40 text-[#D4AF37] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-xs">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#0B1526] uppercase tracking-wider">
                ECA Digital & LGPD
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Proteção máxima de dados de crianças e adolescentes. Criptografia ponta a ponta, anonimização para inteligência analítica e ausência total de publicidade ou monetização de perfis de alunos.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center space-x-1.5 text-[11px] font-semibold text-[#8C6B23]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Conformidade Lei nº 13.709/18</span>
            </div>
          </div>

          {/* Pilar 2: Sustentabilidade Ambiental (E) */}
          <div id="cardSustentabilidadeAmbiental" className="bg-white/90 backdrop-blur-md border border-[#E2DDD3] rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-[#C5A059]/60 hover:shadow-lg transition-all group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-xs">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#0B1526] uppercase tracking-wider">
                Sustentabilidade (E)
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Digitalização total de diários, diagnósticos e dossiês pedagógicos. Eliminação de toneladas de papel nas secretarias municipais e redução da pegada de carbono logística de fiscalização.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Processos 100% Desmaterializados</span>
            </div>
          </div>

          {/* Pilar 3: Impacto Social & Inclusão (S) */}
          <div id="cardImpactoSocialInclusao" className="bg-white/90 backdrop-blur-md border border-[#E2DDD3] rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-[#C5A059]/60 hover:shadow-lg transition-all group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#0B1526] border border-[#C5A059]/40 text-[#D4AF37] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-xs">
                <Users2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#0B1526] uppercase tracking-wider">
                Equidade Social (S)
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Foco no combate à desigualdade de aprendizagem entre escolas rurais e urbanas, garantia de acessibilidade digital e suporte ativo à inclusão de estudantes neurodivergentes.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center space-x-1.5 text-[11px] font-semibold text-[#8C6B23]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Alinhado ao ODS 4 da ONU</span>
            </div>
          </div>

          {/* Pilar 4: Governança Pública (G) */}
          <div id="cardGovernancaPublica" className="bg-white/90 backdrop-blur-md border border-[#E2DDD3] rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-[#C5A059]/60 hover:shadow-lg transition-all group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#112038] text-[#D4AF37] border border-[#C5A059]/40 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-xs">
                <Scale className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#0B1526] uppercase tracking-wider">
                Governança & Atas (G)
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Rastreabilidade fiscal completa, prestação de contas automatizada para o Siope/Fundeb e segurança jurídica total na adesão a Atas de Registro de Preços sob a Lei 14.133/2021.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center space-x-1.5 text-[11px] font-semibold text-[#0B1526]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Auditoria e Compliance TCE/CGU</span>
            </div>
          </div>

        </div>

        {/* Quadro Institucional de Compromisso com o Gestor Público */}
        <div id="blocoCompromissoInstitucional" className="mt-12 bg-white border border-[#E2DDD3] rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-md">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-[#112038] text-[#D4AF37] border border-[#C5A059]/40 flex items-center justify-center flex-shrink-0 shadow-sm">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#0B1526]">
                {TRAJETORIA_INSTITUCIONAL.esgTrackRecord}
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-3xl">
                A solidez da Acme é respaldada por certidões negativas em dia perante todas as esferas federais, estaduais e municipais, além de comitê interno de ética e encarregado de dados (DPO) certificado.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <button
              onClick={() => setSolicitacaoCertidaoAberta(!solicitacaoCertidaoAberta)}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#112038] hover:bg-[#1A2F4E] text-[#D4AF37] border border-[#C5A059]/40 text-xs font-bold shadow-xs cursor-pointer active:scale-98 transition-all"
            >
              <FileCheck2 className="w-4 h-4 text-[#D4AF37]" />
              <span>Solicitar Pacote de Certidões</span>
            </button>
            <div className="flex items-center space-x-2 bg-[#FAF8F3] px-3.5 py-2.5 rounded-xl border border-[#E2DDD3] text-xs font-semibold text-slate-700">
              <span>DPO: dpo@acme-educacao.example</span>
            </div>
          </div>
        </div>

        {/* Modal / Gaveta de Solicitação de Certidões */}
        {solicitacaoCertidaoAberta && (
          <div className="mt-4 p-6 bg-[#112038] text-white border border-[#C5A059]/40 rounded-3xl animate-fadeIn shadow-2xl max-w-2xl mx-auto">
            <h5 className="font-bold text-sm text-[#D4AF37] mb-2 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Emissão Direta do Pacote de Regularidade Fiscal & Trabalhista (CNDs)</span>
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Informe seu e-mail institucional para receber o arquivo digital unificado contendo CND Federal, CNDT, Certidão FGTS e Laudo de Conformidade LGPD da Acme Educação.
            </p>

            {sucessoDpo ? (
              <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-200 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Solicitação enviada com sucesso. O pacote de certidões foi encaminhado ao seu e-mail institucional.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitDpo} className="space-y-2">
                <input
                  type="text"
                  required
                  minLength={2}
                  value={nomeDpo}
                  onChange={(e) => setNomeDpo(e.target.value)}
                  placeholder="Nome do gestor / responsável"
                  className="w-full px-3.5 py-2.5 bg-[#0B1526] border border-[#2A476F] rounded-xl text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={emailDpo}
                    onChange={(e) => setEmailDpo(e.target.value)}
                    placeholder="gestor@prefeitura.gov.br"
                    className="flex-1 px-3.5 py-2.5 bg-[#0B1526] border border-[#2A476F] rounded-xl text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                  <button
                    type="submit"
                    disabled={enviando}
                    className="px-4 py-2.5 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0B1526] font-bold text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {enviando ? 'Enviando...' : 'Enviar Certidões'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

      </div>
    </section>
  );
};
