import type { TabelaDocumentoRestrito, TabelaUsuario } from '@prisma/client';

/** Mesma regra de filtro usada na listagem e no download de documentos restritos. */
export function usuarioPodeAcessarDocumento(
  usuario: Pick<TabelaUsuario, 'perfilAcesso' | 'codigoContratoAta'>,
  doc: Pick<TabelaDocumentoRestrito, 'codigoContratoAta' | 'perfisPermitidos'>
): boolean {
  if (doc.codigoContratoAta && doc.codigoContratoAta !== usuario.codigoContratoAta) {
    return false;
  }

  const perfis = doc.perfisPermitidos as string[] | null;
  if (perfis && perfis.length > 0 && !perfis.includes(usuario.perfilAcesso)) {
    return false;
  }

  return true;
}
