import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { authApi } from '../services/api';

export default function ConfigurarSenhaPage() {
  const [email, setEmail] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [tokenSetup, setTokenSetup] = useState('');
  const [enviando, setEnviando] = useState(false);

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (novaSenha !== confirmar) {
      toast.error('As senhas não coincidem. Digite a mesma senha nos campos 2 e 3 — o token vai só no último campo.');
      return;
    }
    if (novaSenha.length < 10) {
      toast.error('A senha deve ter pelo menos 10 caracteres.');
      return;
    }
    setEnviando(true);
    try {
      await authApi.definirSenhaInicial({
        emailInstitucional: email.trim(),
        novaSenha,
        tokenSetup: tokenSetup.trim(),
      });
      toast.success('Senha definida. Faça login em /cms ou /admin.');
      setNovaSenha('');
      setConfirmar('');
      setTokenSetup('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Não foi possível definir a senha.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1526] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#162846] border border-[#C5A059]/30 rounded-2xl p-8">
        <h1 className="text-lg font-bold text-white text-center">Configurar acesso inicial</h1>
        <p className="text-xs text-slate-400 text-center mt-2 mb-6">
          Em produção, defina aqui a senha do super administrador usando o token{' '}
          <code className="text-[#D4AF37]">SETUP_TOKEN</code> do servidor.
        </p>
        <form onSubmit={submeter} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">E-mail do superadmin</label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@acme-educacao.example"
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Nova senha (mín. 10 caracteres)</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Digite a senha que você vai usar"
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Confirmar a mesma senha</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              placeholder="Repita a senha (não o token)"
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Token de setup (SETUP_TOKEN)</label>
            <input
              type="text"
              required
              autoComplete="off"
              spellCheck={false}
              value={tokenSetup}
              onChange={(e) => setTokenSetup(e.target.value)}
              placeholder="Cole aqui o token do servidor"
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={enviando}
            className="w-full py-2.5 bg-[#C5A059] text-[#0B1526] font-bold rounded-xl text-sm disabled:opacity-60"
          >
            {enviando ? 'Salvando...' : 'Definir senha'}
          </button>
        </form>
        <div className="mt-4 flex flex-col gap-2 text-center text-xs">
          <Link to="/cms" className="text-[#D4AF37] hover:underline">
            Ir para CMS
          </Link>
          <Link to="/" className="text-slate-400 hover:text-white">
            ← Site público
          </Link>
        </div>
      </div>
    </div>
  );
}
