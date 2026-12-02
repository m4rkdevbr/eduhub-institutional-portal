/** Espelho front do RBAC interno (api/src/lib/permissoes.ts). */

export const PERFIS_CLIENTES = [
  'gestorPublico',
  'equipePedagogica',
  'auditoriaControle',
] as const;

export const PERFIS_INTERNOS = [
  'administrador',
  'gerente',
  'marketing',
  'suporte',
  'somenteLeitura',
] as const;

export const PERFIL_LEGADO_EQUIPE = 'equipeInterna';

export type PerfilInterno = (typeof PERFIS_INTERNOS)[number];
export type PerfilAcesso =
  | (typeof PERFIS_CLIENTES)[number]
  | PerfilInterno
  | typeof PERFIL_LEGADO_EQUIPE;

export type Permissao =
  | 'cms.ver'
  | 'cms.escrever'
  | 'admin.acessar'
  | 'dashboard.ver'
  | 'links.ver'
  | 'links.gerenciar'
  | 'leads.ver'
  | 'leads.gerenciar'
  | 'documentos.ver'
  | 'documentos.gerenciar'
  | 'newsletter.ver'
  | 'newsletter.gerenciar'
  | 'chamados.ver'
  | 'usuarios.gerenciar';

const TODAS: Permissao[] = [
  'cms.ver',
  'cms.escrever',
  'admin.acessar',
  'dashboard.ver',
  'links.ver',
  'links.gerenciar',
  'leads.ver',
  'leads.gerenciar',
  'documentos.ver',
  'documentos.gerenciar',
  'newsletter.ver',
  'newsletter.gerenciar',
  'chamados.ver',
  'usuarios.gerenciar',
];

const MATRIZ: Record<PerfilInterno, readonly Permissao[]> = {
  administrador: TODAS,
  gerente: TODAS.filter((p) => p !== 'usuarios.gerenciar'),
  marketing: [
    'cms.ver',
    'cms.escrever',
    'admin.acessar',
    'links.ver',
    'links.gerenciar',
    'leads.ver',
    'newsletter.ver',
  ],
  suporte: [
    'admin.acessar',
    'dashboard.ver',
    'documentos.ver',
    'documentos.gerenciar',
    'leads.ver',
    'leads.gerenciar',
    'chamados.ver',
  ],
  somenteLeitura: [
    'cms.ver',
    'admin.acessar',
    'dashboard.ver',
    'links.ver',
    'leads.ver',
    'documentos.ver',
    'newsletter.ver',
    'chamados.ver',
  ],
};

export const LABEL_PERFIL_INTERNO: Record<PerfilInterno, string> = {
  administrador: 'Administrador',
  gerente: 'Gerente',
  marketing: 'Marketing',
  suporte: 'Suporte',
  somenteLeitura: 'Somente leitura',
};

export const OPCOES_PERFIL_INTERNO = PERFIS_INTERNOS.map((id) => ({
  value: id,
  label: LABEL_PERFIL_INTERNO[id],
}));

export function normalizarPerfilInterno(perfil: string): PerfilInterno | null {
  if (perfil === PERFIL_LEGADO_EQUIPE) return 'administrador';
  if ((PERFIS_INTERNOS as readonly string[]).includes(perfil)) {
    return perfil as PerfilInterno;
  }
  return null;
}

export function isPerfilInterno(perfil: string): boolean {
  return normalizarPerfilInterno(perfil) !== null;
}

export function permissoesDoPerfil(perfil: string): readonly Permissao[] {
  const interno = normalizarPerfilInterno(perfil);
  if (!interno) return [];
  return MATRIZ[interno];
}

export function temPermissao(perfil: string | undefined | null, ...necessarias: Permissao[]): boolean {
  if (!perfil) return false;
  const possuidas = new Set(permissoesDoPerfil(perfil));
  return necessarias.every((p) => possuidas.has(p));
}

export function destinoPosLoginInterno(perfil: string, destino?: string | null): '/cms' | '/admin' {
  if (destino === 'cms' && temPermissao(perfil, 'cms.ver')) return '/cms';
  if (destino === 'admin' && temPermissao(perfil, 'admin.acessar')) return '/admin';
  if (temPermissao(perfil, 'admin.acessar')) return '/admin';
  if (temPermissao(perfil, 'cms.ver')) return '/cms';
  return '/admin';
}
