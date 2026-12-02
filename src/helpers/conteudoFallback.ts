/** Fallback estático só em desenvolvimento — produção exibe apenas dados da API. */
export const USAR_FALLBACK_ESTATICO = import.meta.env.DEV;

export function resolverListaConteudo<T>(
  apiData: T[] | undefined | null,
  fallback: T[]
): T[] {
  if (apiData && apiData.length > 0) return apiData;
  if (USAR_FALLBACK_ESTATICO) return fallback;
  return [];
}
