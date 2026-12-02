import { useQuery } from '@tanstack/react-query';
import { artigosHubData } from '../data/dadosInstitucionais';
import { resolverListaConteudo } from '../helpers/conteudoFallback';
import { conteudoApi, queryKeys } from '../services/api';
import { ArtigoHub } from '../types';

function mapArtigoApi(a: Record<string, unknown>): ArtigoHub {
  return {
    idArtigo: String(a.idArtigo),
    titulo: String(a.titulo),
    slugUrl: String(a.slugUrl),
    categoria: a.categoria as ArtigoHub['categoria'],
    tempoLeituraMinutos: Number(a.tempoLeituraMinutos ?? 5),
    dataPublicacao: String(a.dataPublicacao ?? ''),
    autorNome: String(a.autorNome ?? ''),
    autorCargo: String(a.autorCargo ?? ''),
    resumoExecutivo: String(a.resumoExecutivo ?? ''),
    conteudoFormatado: (a.conteudoFormatado as string[]) ?? [],
    destaqueCitacao: String(a.destaqueCitacao ?? ''),
    tagsSeo: (a.tagsSeo as string[]) ?? [],
    tipoMidia: (a.tipoMidia as ArtigoHub['tipoMidia']) ?? 'artigo',
    imagemCapaUrl: a.imagemCapaUrl as string | undefined,
    fotoAutorUrl: a.fotoAutorUrl as string | undefined,
    videoYoutubeId: a.videoYoutubeId as string | undefined,
    totalLeituras: Number(a.totalLeituras ?? 0),
  };
}

/** Uma única query compartilhada no hub — evita 3 requests iguais. */
export function useArtigosHubHome() {
  return useQuery({
    queryKey: queryKeys.artigos({ page: 1, perPage: 50 }),
    queryFn: async () => {
      const res = await conteudoApi.artigos({ page: 1, perPage: 50 });
      return (res.data.data as Record<string, unknown>[]).map(mapArtigoApi);
    },
    staleTime: 60_000,
    retry: 1,
  });
}

export function usarListaArtigosHub(data: ArtigoHub[] | undefined) {
  return resolverListaConteudo(data, artigosHubData);
}
