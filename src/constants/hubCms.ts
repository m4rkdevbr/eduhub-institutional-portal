export const CATEGORIAS_HUB = [
  { value: 'neurodivergencia', label: 'Neurodivergência' },
  { value: 'saudeMentalAura', label: 'Saúde Mental (Aura)' },
  { value: 'gestaoEvidencias', label: 'Gestão & Evidências / Saeb' },
  { value: 'politicasBncc', label: 'BNCC & Políticas Públicas' },
] as const;

export const TIPOS_MIDIA_HUB = [
  { value: 'artigo', label: 'Artigo' },
  { value: 'entrevista', label: 'Entrevista' },
  { value: 'video', label: 'Vídeo' },
  { value: 'relatorio', label: 'Relatório' },
] as const;

export const TIPOS_CARROSSEL = [
  { value: 'noticia', label: 'Notícia em destaque' },
  { value: 'video', label: 'Vídeo em destaque' },
  { value: 'artigo', label: 'Artigo em destaque' },
] as const;

export type CategoriaHubValor = (typeof CATEGORIAS_HUB)[number]['value'];
export type TipoMidiaHubValor = (typeof TIPOS_MIDIA_HUB)[number]['value'];
export type TipoCarrosselValor = (typeof TIPOS_CARROSSEL)[number]['value'];

export function slugifyTitulo(titulo: string): string {
  return titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function labelCategoriaHub(categoria: string): string {
  return CATEGORIAS_HUB.find((c) => c.value === categoria)?.label ?? categoria;
}
