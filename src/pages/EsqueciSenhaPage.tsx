import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { authApi } from '../services/api';

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const { data } = await authApi.esqueciSenha(email.trim());
      setEnviado(true);
      toast.success(data?.message || 'Se o e-mail existir, enviaremos o link.');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Não foi possível processar a solicitação.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1526] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#162846] border border-[#C5A059]/30 rounded-2xl p-8">
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#C5A059]/15 flex items-center justify-center">
            <KeyRound className="w-6 h-6 text-[#D4AF37]" />
          </div>
        </div>
        <h1 className="text-lg font-bold text-white text-center">Esqueci minha senha</h1>
        <p className="text-xs text-slate-400 text-center mt-2 mb-6">
          Informe o e-mail institucional cadastrado. Se existir conta ativa, enviaremos um link válido por 1 hora.
        </p>

        {enviado ? (
          <div className="space-y-4 text-center">
            <div className="p-4 rounded-xl bg-[#112038] border border-[#C5A059]/25 text-sm text-slate-300">
              <Mail className="w-5 h-5 text-[#D4AF37] mx-auto mb-2" />
              Verifique sua caixa de entrada e o spam. Depois abra o link do e-mail para criar a nova senha.
            </div>
            <Link to="/login" className="inline-block text-[#D4AF37] text-sm hover:underline">
              Voltar ao login
            </Link>
          </div>
        ) : (
          <form onSubmit={submeter} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">E-mail institucional</label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={enviando}
              className="w-full py-2.5 bg-[#C5A059] text-[#0B1526] font-bold rounded-xl text-sm disabled:opacity-60"
            >
              {enviando ? 'Enviando...' : 'Enviar link de redefinição'}
            </button>
          </form>
        )}

        <div className="mt-6 flex flex-col gap-2 text-center text-xs">
          <Link to="/login" className="text-slate-400 hover:text-white">
            ← Voltar ao login
          </Link>
          <Link to="/" className="text-slate-500 hover:text-slate-300">
            Site público
          </Link>
        </div>
      </div>
    </div>
  );
}
