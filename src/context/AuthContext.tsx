import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { authApi } from '../services/api';
import { UsuarioSessao } from '../types';

interface AuthContextValue {
  usuario: UsuarioSessao | null;
  carregando: boolean;
  login: (email: string, senha: string) => Promise<UsuarioSessao>;
  logout: () => Promise<void>;
  recarregar: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TIMEOUT_SESSAO_MS = 5_000;

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioSessao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const requisicaoSessaoRef = useRef(0);

  const recarregar = useCallback(async () => {
    const idRequisicao = ++requisicaoSessaoRef.current;
    try {
      const { data } = await withTimeout(authApi.me(), TIMEOUT_SESSAO_MS);
      if (idRequisicao === requisicaoSessaoRef.current) {
        setUsuario(data.data);
      }
    } catch {
      if (idRequisicao === requisicaoSessaoRef.current) {
        setUsuario(null);
      }
    }
  }, []);

  useEffect(() => {
    let cancelado = false;

    (async () => {
      try {
        await recarregar();
      } finally {
        setCarregando(false);
        if (cancelado) {
          requisicaoSessaoRef.current += 1;
        }
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [recarregar]);

  const login = useCallback(async (email: string, senha: string) => {
    const { data } = await authApi.login(email, senha);
    const usuarioLogado = data.data as UsuarioSessao;
    setUsuario(usuarioLogado);
    setCarregando(false);
    return usuarioLogado;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUsuario(null);
    }
  }, []);

  const value = useMemo(
    () => ({ usuario, carregando, login, logout, recarregar }),
    [usuario, carregando, login, logout, recarregar]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve estar dentro de AuthProvider');
  return ctx;
}
