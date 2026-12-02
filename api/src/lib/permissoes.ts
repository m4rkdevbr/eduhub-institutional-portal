/** RBAC interno — perfis da equipe Acme + permissões por recurso. */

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

/** Legado: tratado como administrador. */
export const PERFIL_LEGADO_EQUIPE = 'equipeInterna';

export type PerfilCliente = (typeof PERFIS_CLIENTES)[number];
export type PerfilInterno = (typeof PERFIS_INTERNOS)[number];
export type PerfilAcesso = PerfilCliente | PerfilInterno | typeof PERFIL_LEGADO_EQUIPE;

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

export function isPerfilCliente(perfil: string): boolean {
  return (PERFIS_CLIENTES as readonly string[]).includes(perfil);
}

export function permissoesDoPerfil(perfil: string): readonly Permissao[] {
  const interno = normalizarPerfilInterno(perfil);
  if (!interno) return [];
  return MATRIZ[interno];
}

export function temPermissao(perfil: string, ...necessarias: Permissao[]): boolean {
  const possuidas = new Set(permissoesDoPerfil(perfil));
  return necessarias.every((p) => possuidas.has(p));
}

/** Resolve permissão exigida para rota do adminRouter (path relativo). */
export function resolverPermissaoRota(method: string, path: string): Permissao[] | null {
  const m = method.toUpperCase();
  const p = path.split('?')[0] || '/';

  if (p.startsWith('/usuarios')) {
    return ['usuarios.gerenciar'];
  }

  const cmsPrefixes = [
    '/artigos',
    '/parceiros',
    '/clientes',
    '/cases',
    '/educacao',
    '/carrossel',
    '/midias',
    '/instagram',
  ];
  if (cmsPrefixes.some((prefix) => p.startsWith(prefix))) {
    return m === 'GET' ? ['cms.ver'] : ['cms.escrever'];
  }

  if (p.startsWith('/links-direcionados')) {
    return m === 'GET' ? ['links.ver'] : ['links.gerenciar'];
  }

  if (p.startsWith('/leads')) {
    return m === 'GET' ? ['leads.ver'] : ['leads.gerenciar'];
  }

  if (p.startsWith('/documentos')) {
    return m === 'GET' ? ['documentos.ver'] : ['documentos.gerenciar'];
  }

  if (p.startsWith('/newsletter')) {
    return m === 'GET' ? ['newsletter.ver'] : ['newsletter.gerenciar'];
  }

  if (p.startsWith('/chamados')) {
    return ['chamados.ver'];
  }

  if (p.startsWith('/dashboard')) {
    return ['dashboard.ver'];
  }

  return ['admin.acessar'];
}

export function destinoPosLoginInterno(perfil: string, destino?: string | null): '/cms' | '/admin' {
  if (destino === 'cms' && temPermissao(perfil, 'cms.ver')) return '/cms';
  if (destino === 'admin' && temPermissao(perfil, 'admin.acessar')) return '/admin';
  if (temPermissao(perfil, 'admin.acessar')) return '/admin';
  if (temPermissao(perfil, 'cms.ver')) return '/cms';
  return '/admin';
}
