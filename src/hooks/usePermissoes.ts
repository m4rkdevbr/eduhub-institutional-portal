import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  isPerfilInterno,
  permissoesDoPerfil,
  temPermissao,
  type Permissao,
} from '../lib/permissoes';

export function usePermissoes() {
  const { usuario } = useAuth();
  const perfil = usuario?.perfilAcesso;

  return useMemo(() => {
    const pode = (...necessarias: Permissao[]) => temPermissao(perfil, ...necessarias);
    return {
      perfil,
      isInterno: Boolean(perfil && isPerfilInterno(perfil)),
      permissoes: perfil ? permissoesDoPerfil(perfil) : [],
      pode,
    };
  }, [perfil]);
}
