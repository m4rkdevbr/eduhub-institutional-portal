import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { authApi } from '../services/api';

export default function RedefinirSenhaPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = useMemo(() => (searchParams.get('token') || '').trim(), [searchParams]);
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [enviando, setEnviando] = useState(false);

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Link inválido. Solicite um novo em “Esqueci minha senha”.');
      return;
    }
    if (novaSenha !== confirmar) {
      toast.error('As senhas não coincidem.');
      return;
    }
    if (novaSenha.length < 10) {
      toast.error('A senha deve ter pelo menos 10 caracteres.');
      return;
    }
    setEnviando(true);
    try {
      const { data } = await authApi.redefinirSenha({ token, novaSenha });
      toast.success(data?.message || 'Senha redefinida com sucesso.');
      navigate('/login', { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Não foi possível redefinir a senha.');
    } finally {
      setEnviando(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#0B1526] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#162846] border border-[#C5A059]/30 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-300 mb-4">Link incompleto ou inválido.</p>
          <Link to="/esqueci-senha" className="text-[#D4AF37] text-sm hover:underline">
            Solicitar novo link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1526] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#162846] border border-[#C5A059]/30 rounded-2xl p-8">
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#C5A059]/15 flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#D4AF37]" />
          </div>
        </div>
        <h1 className="text-lg font-bold text-white text-center">Nova senha</h1>
        <p className="text-xs text-slate-400 text-center mt-2 mb-6">
          Defina uma senha forte (mínimo 10 caracteres). Após salvar, faça login normalmente.
        </p>
        <form onSubmit={submeter} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Nova senha</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Confirmar senha</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={enviando}
            className="w-full py-2.5 bg-[#C5A059] text-[#0B1526] font-bold rounded-xl text-sm disabled:opacity-60"
          >
            {enviando ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
        <div className="mt-6 text-center text-xs">
          <Link to="/login" className="text-slate-400 hover:text-white">
            ← Voltar ao login
          </Link>
        </div>
      </div>
    </div>
  );
}
