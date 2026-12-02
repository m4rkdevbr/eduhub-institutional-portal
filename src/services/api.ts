import axios from 'axios';
import { MIDIA_UPLOAD_TIMEOUT_MS } from '../constants/uploadMidia';

const baseURL = import.meta.env.VITE_API_URL || '/api/v1';
const API_TIMEOUT_MS = 8_000;
const UPLOAD_TIMEOUT_MS = MIDIA_UPLOAD_TIMEOUT_MS;

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: API_TIMEOUT_MS,
});

const rotasSemRefreshAutomatico = [
  '/auth/me',
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/esqueci-senha',
  '/auth/redefinir-senha',
  '/auth/definir-senha-inicial',
];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const url = String(original?.url ?? '');
    const pularRefresh = rotasSemRefreshAutomatico.some((rota) => url.includes(rota));

    if (
      !pularRefresh &&
      error.response?.status === 401 &&
      original &&
      !original._retry
    ) {
      original._retry = true;
      try {
        await api.post('/auth/refresh');
        return api(original);
      } catch {
        /* sessão expirada */
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (emailInstitucional: string, senha: string) =>
    api.post('/auth/login', { emailInstitucional, senha }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  definirSenhaInicial: (data: { emailInstitucional: string; novaSenha: string; tokenSetup: string }) =>
    api.post('/auth/definir-senha-inicial', data),
  esqueciSenha: (emailInstitucional: string) =>
    api.post('/auth/esqueci-senha', { emailInstitucional }),
  redefinirSenha: (data: { token: string; novaSenha: string }) =>
    api.post('/auth/redefinir-senha', data),
};

export const conteudoApi = {
  artigos: (params?: { categoria?: string; page?: number; perPage?: number }) =>
    api.get('/conteudo/artigos', {
      params: params
        ? {
            categoria: params.categoria,
            page: params.page,
            per_page: params.perPage,
          }
        : undefined,
    }),
  artigo: (slug: string) => api.get(`/conteudo/artigos/${slug}`),
  carrossel: () => api.get('/conteudo/carrossel'),
  hubMetricas: () => api.get('/conteudo/hub-metricas'),
  parceiros: () => api.get('/conteudo/parceiros'),
  clientes: () => api.get('/conteudo/clientes'),
  cases: () => api.get('/conteudo/cases'),
  educacao: () => api.get('/conteudo/educacao'),
  instagram: () => api.get('/conteudo/instagram'),
  acesso: (token: string) => api.get(`/acesso/${token}`),
  registrarVisualizacaoAcesso: (token: string) => api.post(`/acesso/${token}/visualizacao`),
};

export const publicoApi = {
  lead: (data: object) => api.post('/leads', data),
  contato: (data: object) => api.post('/contato', data),
  proposta: (data: object) => api.post('/propostas/gerar-pdf', data),
  dossie: (data: object) => api.post('/dossie/solicitar', data),
  newsletter: (data: object) => api.post('/newsletter/inscrever', data),
};

export const restritoApi = {
  documentos: () => api.get('/restrito/documentos'),
  downloadDocumento: (id: string) =>
    api.get(`/restrito/documentos/${id}/download`, { responseType: 'blob' }),
  resumo: () => api.get('/restrito/resumo'),
  notificacoes: () => api.get('/restrito/notificacoes'),
  marcarNotificacaoLida: (id: string) => api.patch(`/restrito/notificacoes/${id}/lida`),
  chamados: () => api.get('/restrito/chamados'),
  criarChamado: (data: object) => api.post('/restrito/chamados', data),
  contato: (data: object) => api.post('/restrito/contato', data),
  solicitarDossie: (data: object) => api.post('/restrito/dossie/solicitar', data),
};

export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),
  artigos: (params?: { page?: number; perPage?: number; busca?: string }) =>
    api.get('/admin/artigos', {
      params: {
        page: params?.page,
        per_page: params?.perPage,
        busca: params?.busca || undefined,
      },
    }),
  criarArtigo: (data: object) => api.post('/admin/artigos', data),
  atualizarArtigo: (id: string, data: object) => api.put(`/admin/artigos/${id}`, data),
  excluirArtigo: (id: string) => api.delete(`/admin/artigos/${id}`),
  parceiros: () => api.get('/admin/parceiros'),
  criarParceiro: (data: object) => api.post('/admin/parceiros', data),
  atualizarParceiro: (id: string, data: object) => api.put(`/admin/parceiros/${id}`, data),
  excluirParceiro: (id: string) => api.delete(`/admin/parceiros/${id}`),
  clientes: () => api.get('/admin/clientes'),
  criarCliente: (data: object) => api.post('/admin/clientes', data),
  atualizarCliente: (id: string, data: object) => api.put(`/admin/clientes/${id}`, data),
  excluirCliente: (id: string) => api.delete(`/admin/clientes/${id}`),
  cases: () => api.get('/admin/cases'),
  criarCase: (data: object) => api.post('/admin/cases', data),
  atualizarCase: (id: string, data: object) => api.put(`/admin/cases/${id}`, data),
  excluirCase: (id: string) => api.delete(`/admin/cases/${id}`),
  educacao: () => api.get('/admin/educacao'),
  criarPrioridadeEducacao: (data: object) => api.post('/admin/educacao', data),
  atualizarPrioridadeEducacao: (id: string, data: object) => api.put(`/admin/educacao/${id}`, data),
  excluirPrioridadeEducacao: (id: string) => api.delete(`/admin/educacao/${id}`),
  previewArtigo: (slug: string) => api.get(`/admin/artigos/preview/${slug}`),
  links: () => api.get('/admin/links-direcionados'),
  criarLink: (data: object) => api.post('/admin/links-direcionados', data),
  atualizarLink: (id: string, data: object) => api.put(`/admin/links-direcionados/${id}`, data),
  excluirLink: (id: string) => api.delete(`/admin/links-direcionados/${id}`),
  linkAnalytics: () => api.get('/admin/links-direcionados/analytics'),
  qrcodeUrl: (id: string) => `${baseURL}/admin/links-direcionados/${id}/qrcode`,
  urlQrInfo: (id: string) => api.get(`/admin/links-direcionados/${id}/url-qr`),
  leads: () => api.get('/admin/leads'),
  marcarLeadContactado: (id: string, observacoes?: string) =>
    api.patch(`/admin/leads/${id}/contactado`, { observacoes }),
  documentos: () => api.get('/admin/documentos'),
  criarDocumento: (data: object) => api.post('/admin/documentos', data),
  uploadDocumento: (arquivo: File) => {
    const form = new FormData();
    form.append('arquivo', arquivo);
    return api.post('/admin/documentos/upload', form, {
      timeout: UPLOAD_TIMEOUT_MS,
      transformRequest: [
        (data, headers) => {
          if (data instanceof FormData) {
            delete headers['Content-Type'];
          }
          return data;
        },
      ],
    });
  },
  carrossel: () => api.get('/admin/carrossel'),
  criarCarrossel: (data: object) => api.post('/admin/carrossel', data),
  atualizarCarrossel: (id: string, data: object) => api.put(`/admin/carrossel/${id}`, data),
  excluirCarrossel: (id: string) => api.delete(`/admin/carrossel/${id}`),
  uploadMidia: (arquivo: File) => {
    const form = new FormData();
    form.append('arquivo', arquivo);
    return api.post('/admin/midias/upload', form, {
      timeout: UPLOAD_TIMEOUT_MS,
      transformRequest: [
        (data, headers) => {
          if (data instanceof FormData) {
            delete headers['Content-Type'];
          }
          return data;
        },
      ],
    });
  },
  listarMidias: () => api.get('/admin/midias'),
  excluirMidia: (nomeArquivo: string) => api.delete(`/admin/midias/${encodeURIComponent(nomeArquivo)}`),
  campanhas: () => api.get('/admin/newsletter/campanhas'),
  criarCampanha: (data: object) => api.post('/admin/newsletter/campanhas', data),
  atualizarCampanha: (id: string, data: object) => api.put(`/admin/newsletter/campanhas/${id}`, data),
  excluirCampanha: (id: string) => api.delete(`/admin/newsletter/campanhas/${id}`),
  dispararCampanha: (id: string) => api.post(`/admin/newsletter/campanhas/${id}/disparar`),
  inscritos: () => api.get('/admin/newsletter/inscritos'),
  syncInstagram: (posts: object[]) => api.post('/admin/instagram/sync', { posts }),
  syncInstagramGraph: (limite = 12) => api.post('/admin/instagram/graph-sync', { limite }),
  agendarCampanha: (id: string, dataAgendamento: string) =>
    api.post(`/admin/newsletter/campanhas/${id}/agendar`, { dataAgendamento }),
  usuarios: (escopo: 'todos' | 'internos' | 'clientes' = 'internos') =>
    api.get('/admin/usuarios', { params: { escopo } }),
  criarUsuario: (data: object) => api.post('/admin/usuarios', data),
  atualizarUsuario: (id: string, data: object) => api.put(`/admin/usuarios/${id}`, data),
  redefinirSenhaUsuario: (id: string) => api.post(`/admin/usuarios/${id}/redefinir-senha`),
  chamados: () => api.get('/admin/chamados'),
};

export const queryKeys = {
  artigos: (params?: object) => ['artigos', params] as const,
  artigo: (slug: string) => ['artigo', slug] as const,
  carrossel: ['carrossel'] as const,
  hubMetricas: ['hubMetricas'] as const,
  parceiros: ['parceiros'] as const,
  clientes: ['clientes'] as const,
  cases: ['cases'] as const,
  educacao: ['educacao'] as const,
  instagram: ['instagram'] as const,
  me: ['me'] as const,
  documentos: ['documentos'] as const,
  notificacoes: ['notificacoes'] as const,
  adminDashboard: ['adminDashboard'] as const,
  adminArtigos: (params?: object) => ['adminArtigos', params] as const,
  adminCarrossel: ['adminCarrossel'] as const,
  adminParceiros: ['adminParceiros'] as const,
  adminClientes: ['adminClientes'] as const,
  adminCases: ['adminCases'] as const,
  adminMidias: ['adminMidias'] as const,
  adminEducacao: ['adminEducacao'] as const,
  adminLinkAnalytics: ['adminLinkAnalytics'] as const,
  adminLeads: ['adminLeads'] as const,
  adminLinks: ['adminLinks'] as const,
  adminDocumentos: ['adminDocumentos'] as const,
  adminUsuarios: (escopo?: string) => ['adminUsuarios', escopo] as const,
  adminChamados: ['adminChamados'] as const,
  restritoResumo: ['restritoResumo'] as const,
};
