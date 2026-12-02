import React, { useState } from 'react';
import { X, Mail, User, Building2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { publicoApi } from '../services/api';
import { obterTokenRecaptcha } from '../helpers/recaptcha';
import { marcarPopupNewsletterComoVisto } from '../helpers/newsletterPopup';

interface LeadCapturePopupProps {
  aberto: boolean;
  aoFechar: () => void;
}

export const LeadCapturePopup: React.FC<LeadCapturePopupProps> = ({ aberto, aoFechar }) => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [orgao, setOrgao] = useState('');
  const [consentimento, setConsentimento] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const fechar = () => {
    marcarPopupNewsletterComoVisto();
    aoFechar();
  };

  if (!aberto) return null;

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentimento) {
      toast.info('É necessário aceitar a política de privacidade.');
      return;
    }
    setEnviando(true);
    try {
      const recaptchaToken = await obterTokenRecaptcha('lead_popup');
      await publicoApi.lead({
        nomeCompleto: nome,
        emailContato: email,
        orgaoInteresse: orgao,
        origemCaptacao: 'popup',
        consentimentoLgpd: true,
        recaptchaToken,
      });
      setSucesso(true);
      toast.success('Cadastro realizado! Entraremos em contato.');
      setTimeout(fechar, 2500);
    } catch {
      toast.error('Não foi possível registrar. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90] w-[calc(100%-2rem)] max-w-sm pointer-events-none"
      role="dialog"
      aria-labelledby="popup-newsletter-titulo"
      aria-modal="false"
    >
      <div className="pointer-events-auto bg-white rounded-2xl shadow-2xl border border-[#E2DDD3]/80 p-5 sm:p-6 relative animate-slideUpPopup ring-1 ring-black/5">
        <button
          type="button"
          onClick={fechar}
          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Fechar"
        >
          <X className="w-4 h-4 text-slate-500" />
        </button>

        {sucesso ? (
          <div className="text-center py-4 pr-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#0B1526]">Obrigado pelo interesse!</h3>
            <p className="text-xs text-slate-600 mt-1">Nossa equipe entrará em contato em breve.</p>
          </div>
        ) : (
          <>
            <h3 id="popup-newsletter-titulo" className="text-lg font-extrabold text-[#0B1526] pr-8">
              Receba conteúdos exclusivos
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Cadastre-se para materiais sobre educação pública, neurodivergência e compliance.
            </p>

            <form onSubmit={submeter} className="mt-4 space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Nome</label>
                <div className="relative mt-0.5">
                  <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-[#E2DDD3] rounded-lg text-xs"
                    placeholder="Seu nome"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">E-mail *</label>
                <div className="relative mt-0.5">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-[#E2DDD3] rounded-lg text-xs"
                    placeholder="email@instituicao.gov.br"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500">Órgão / Instituição</label>
                <div className="relative mt-0.5">
                  <Building2 className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={orgao}
                    onChange={(e) => setOrgao(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-[#E2DDD3] rounded-lg text-xs"
                    placeholder="Secretaria de Educação..."
                  />
                </div>
              </div>
              <label className="flex items-start gap-2 text-[10px] text-slate-600 cursor-pointer leading-snug">
                <input
                  type="checkbox"
                  checked={consentimento}
                  onChange={(e) => setConsentimento(e.target.checked)}
                  className="mt-0.5 shrink-0"
                />
                <span>Autorizo o tratamento dos meus dados conforme a LGPD para receber comunicações da Acme.</span>
              </label>
              <button
                type="submit"
                disabled={enviando}
                className="w-full py-2.5 bg-[#0B1526] text-white text-xs font-bold rounded-lg hover:bg-[#112038] disabled:opacity-60 transition-colors"
              >
                {enviando ? 'Enviando...' : 'Quero receber conteúdos'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
