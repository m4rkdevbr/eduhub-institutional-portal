import React, { useState } from 'react';
import { X, Mail, Send, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { publicoApi } from '../services/api';
import { obterTokenRecaptcha } from '../helpers/recaptcha';

interface ContactFormModalProps {
  aberto: boolean;
  aoFechar: () => void;
}

export const ContactFormModal: React.FC<ContactFormModalProps> = ({ aberto, aoFechar }) => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [assunto, setAssunto] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!aberto) return null;

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const recaptchaToken = await obterTokenRecaptcha('contato');
      await publicoApi.contato({ nomeRemetente: nome, emailRemetente: email, assunto, mensagem, recaptchaToken });
      toast.success('Mensagem enviada! Responderemos em breve.');
      aoFechar();
      setNome('');
      setEmail('');
      setAssunto('');
      setMensagem('');
    } catch {
      toast.error('Erro ao enviar. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 relative animate-scaleUp">
        <button type="button" onClick={aoFechar} className="absolute top-4 right-4 p-1 rounded-full hover:bg-slate-100">
          <X className="w-5 h-5 text-slate-500" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-5 h-5 text-[#C5A059]" />
          <h3 className="text-xl font-extrabold text-[#0B1526]">Fale com a Acme</h3>
        </div>

        <form onSubmit={submeter} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" className="px-4 py-2.5 border border-[#E2DDD3] rounded-xl text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" className="px-4 py-2.5 border border-[#E2DDD3] rounded-xl text-sm" />
          </div>
          <input required value={assunto} onChange={(e) => setAssunto(e.target.value)} placeholder="Assunto" className="w-full px-4 py-2.5 border border-[#E2DDD3] rounded-xl text-sm" />
          <textarea required value={mensagem} onChange={(e) => setMensagem(e.target.value)} placeholder="Mensagem" rows={4} className="w-full px-4 py-2.5 border border-[#E2DDD3] rounded-xl text-sm resize-none" />
          <button type="submit" disabled={enviando} className="w-full py-3 bg-[#C5A059] text-[#0B1526] font-bold rounded-xl hover:bg-[#D4AF37] disabled:opacity-60 flex items-center justify-center gap-2">
            <Send className="w-4 h-4" /> {enviando ? 'Enviando...' : 'Enviar mensagem'}
          </button>
        </form>
      </div>
    </div>
  );
};
