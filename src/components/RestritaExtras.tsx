import { Send } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { restritoApi } from '../services/api';

export function ContatoInstitucionalForm() {
  const [assunto, setAssunto] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await restritoApi.contato({ assunto, mensagem });
      toast.success('Mensagem enviada ao e-mail institucional');
      setAssunto('');
      setMensagem('');
    } catch {
      toast.error('Erro ao enviar');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D8D2C4] shadow-sm animate-fadeIn">
      <h3 className="text-base font-bold text-[#0E1B33]">Contato com a Acme</h3>
      <p className="text-xs text-slate-600 mt-1">Sua mensagem será encaminhada ao e-mail institucional da empresa.</p>
      <form onSubmit={submeter} className="mt-6 space-y-4">
        <input
          required
          value={assunto}
          onChange={(e) => setAssunto(e.target.value)}
          placeholder="Assunto"
          className="w-full px-3 py-2 border rounded-xl text-sm"
          maxLength={200}
        />
        <textarea
          required
          rows={4}
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Mensagem"
          className="w-full px-3 py-2 border rounded-xl text-sm resize-none"
          maxLength={5000}
        />
        <button
          type="submit"
          disabled={enviando}
          className="px-4 py-2.5 bg-[#112038] text-white rounded-xl text-xs font-bold flex items-center gap-2"
        >
          <Send className="w-3.5 h-3.5" /> {enviando ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
    </div>
  );
}
