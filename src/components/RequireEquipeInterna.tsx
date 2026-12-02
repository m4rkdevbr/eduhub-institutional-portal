import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LogoMarca } from './LogoMarca';
import { isPerfilInterno, temPermissao, type Permissao } from '../lib/permissoes';
import { usePermissoes } from '../hooks/usePermissoes';

interface RequireEquipeInternaProps {
  titulo: string;
  /** Linha dourada abaixo do título (login / bloqueio). */
  subtitulo?: string;
  children: React.ReactNode;
  /** Permissão mínima para ver a área (default: qualquer perfil interno). */
  permissao?: Permissao;
}

/** Guarda rotas internas (/cms, /admin) — perfis internos da equipe Acme. */
export function RequireEquipeInterna({
  titulo,
  subtitulo = 'Equipe Acme',
  children,
  permissao,
}: RequireEquipeInternaProps) {
  const { usuario, carregando, login, logout } = useAuth();
  const [email, setEmail] = React.useState('');
  const [senha, setSenha] = React.useState('');
  const [enviando, setEnviando] = React.useState(false);
  const [erro, setErro] = React.useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setErro('');
    try {
      await login(email, senha);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string; code?: string } } })?.response?.data?.message;
      const code = (err as { response?: { data?: { code?: string } } })?.response?.data?.code;
      if (code === 'SENHA_PENDENTE') {
        setErro('Senha ainda não definida. Use a página de configuração de acesso.');
      } else {
        setErro(msg || 'Credenciais inválidas.');
      }
    } finally {
      setEnviando(false);
    }
  };

  if (carregando && !usuario) {
    return (
      <div className="min-h-screen bg-[#0B1526] flex items-center justify-center text-white text-sm">
        Verificando sessão...
      </div>
    );
  }

  const perfilOk = Boolean(usuario && isPerfilInterno(usuario.perfilAcesso));
  const permissaoOk = !permissao || temPermissao(usuario?.perfilAcesso, permissao);

  if (!perfilOk || !permissaoOk) {
    if (usuario && isPerfilInterno(usuario.perfilAcesso) && !permissaoOk) {
      return (
        <div className="min-h-screen bg-[#0B1526] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#162846] border border-[#C5A059]/30 rounded-2xl p-8 text-center">
            <LogoMarca variant="horizontal" theme="dark" size="sm" className="flex w-full justify-center mb-6" />
            <h1 className="text-lg font-bold text-white text-center">{titulo}</h1>
            {subtitulo && (
              <p className="text-xs font-semibold text-[#D4AF37] text-center tracking-wide mt-1">
                {subtitulo}
              </p>
            )}
            <p className="text-xs text-slate-400 mt-2 mb-6">
              Seu perfil não tem permissão para esta área.
            </p>
            <div className="flex flex-col gap-2 text-xs">
              {temPermissao(usuario.perfilAcesso, 'cms.ver') && (
                <Link to="/cms" className="text-[#D4AF37] hover:underline">
                  Ir para o CMS
                </Link>
              )}
              {temPermissao(usuario.perfilAcesso, 'admin.acessar') && (
                <Link to="/admin" className="text-[#D4AF37] hover:underline">
                  Ir para o Admin
                </Link>
              )}
              <button type="button" onClick={logout} className="text-slate-400 hover:text-white">
                Sair
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#0B1526] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#162846] border border-[#C5A059]/30 rounded-2xl p-8">
          <LogoMarca variant="horizontal" theme="dark" size="sm" className="flex w-full justify-center mb-6" />
          <h1 className="text-lg font-bold text-white text-center">{titulo}</h1>
          {subtitulo && (
            <p className="text-xs font-semibold text-[#D4AF37] text-center tracking-wide mt-1">
              {subtitulo}
            </p>
          )}
          <p className="text-xs text-slate-400 text-center mt-2 mb-6">
            Acesso exclusivo da equipe Acme.
          </p>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail institucional"
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
            />
            <input
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Senha"
              className="w-full px-3 py-2.5 bg-[#112038] border border-[#C5A059]/30 rounded-xl text-sm text-white"
            />
            {erro && <p className="text-xs text-red-300">{erro}</p>}
            <button
              type="submit"
              disabled={enviando}
              className="w-full py-2.5 bg-[#C5A059] text-[#0B1526] font-bold rounded-xl text-sm disabled:opacity-60"
            >
              {enviando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
          <div className="mt-4 flex flex-col gap-2 text-center text-xs">
            <Link to="/esqueci-senha" className="text-[#D4AF37] hover:underline">
              Esqueci minha senha
            </Link>
            <Link to="/configurar-acesso" className="text-[#D4AF37] hover:underline">
              Configurar senha inicial (produção)
            </Link>
            <Link to="/login" className="text-slate-400 hover:text-white">
              Portal restrito (clientes)
            </Link>
            <Link to="/" className="text-slate-400 hover:text-white">
              ← Site público
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function ShellEquipeInterna({
  titulo,
  abaAtiva,
  children,
}: {
  titulo: string;
  abaAtiva: 'cms' | 'admin';
  children: React.ReactNode;
}) {
  const { logout } = useAuth();
  const { pode } = usePermissoes();
  const [menuAberto, setMenuAberto] = React.useState(false);

  const linkClass = (aba: 'cms' | 'admin') =>
    `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
      abaAtiva === aba ? 'bg-[#C5A059] text-[#0B1526]' : 'hover:bg-white/10'
    }`;

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      {pode('cms.ver') && (
        <Link to="/cms" className={linkClass('cms')} onClick={onNavigate}>
          CMS Editorial
        </Link>
      )}
      {pode('admin.acessar') && (
        <Link to="/admin" className={linkClass('admin')} onClick={onNavigate}>
          Admin Operacional
        </Link>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex flex-col md:flex-row">
      <header className="md:hidden bg-[#0B1526] text-white px-4 py-3 flex items-center justify-between border-b border-[#C5A059]/30">
        <LogoMarca variant="horizontal" theme="dark" size="sm" />
        <button
          type="button"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setMenuAberto((v) => !v)}
          className="p-2 rounded-lg hover:bg-white/10"
        >
          {menuAberto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {menuAberto && (
        <div className="md:hidden bg-[#0B1526] text-white px-4 pb-4 space-y-1 border-b border-[#C5A059]/20">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-2">Equipe Acme</p>
          <NavLinks onNavigate={() => setMenuAberto(false)} />
          <Link to="/" className="block text-xs text-slate-400 hover:text-white mt-3" onClick={() => setMenuAberto(false)}>
            ← Site público
          </Link>
          <button type="button" onClick={logout} className="block text-xs text-slate-400 hover:text-white mt-1 text-left">
            Sair
          </button>
        </div>
      )}

      <aside className="hidden md:flex w-56 bg-[#0B1526] text-white p-4 flex-col shrink-0">
        <LogoMarca variant="horizontal" theme="dark" size="sm" />
        <p className="text-[10px] text-slate-400 mt-4 uppercase tracking-wider font-bold">Equipe Acme</p>
        <nav className="mt-4 space-y-1 flex-1">
          <NavLinks />
        </nav>
        <Link to="/" className="text-xs text-slate-400 hover:text-white mt-4">
          ← Site público
        </Link>
        <button type="button" onClick={logout} className="mt-2 text-xs text-slate-400 hover:text-white text-left">
          Sair
        </button>
      </aside>

      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-auto">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1526]">{titulo}</h1>
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
