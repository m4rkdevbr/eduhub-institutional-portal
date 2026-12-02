export interface PrioridadeEducacao {
  idPrioridade: string;
  numeroOrdem: number;
  titulo: string;
  subtitulo: string;
  desafioGestaoPublica: string;
  solucaoProposta: string;
  indicadoresImpacto: string[];
  normaLegalReferencia: string;
  tagDestaque: string;
  iconeNome: string;
  imagemIlustrativaUrl?: string;
}

export interface CasoSucesso {
  idCaso: string;
  clienteNome: string;
  tipoEntidade: 'publica' | 'privada' | 'consorcio' | string;
  localizacao: string;
  anoInicio: string;
  escopoGeral: string;
  destaqueMetrico: string;
  descricaoContida: string;
  modalidadeContratacao: string;
  statusAta: 'vigente' | 'emExecucao' | 'renovado' | string;
  imagemCapaUrl?: string;
  publicavel?: boolean;
}

export interface ParceiroHub {
  idParceiro: string;
  nomeParceiro: string;
  descricaoCurta?: string | null;
  logoUrl?: string | null;
  siteUrl?: string | null;
  ordemExibicao: number;
  ativo: boolean;
}

export interface ClienteHub {
  idCliente: string;
  nomeCliente: string;
  tipoEntidade: string;
  localizacao?: string | null;
  uf?: string | null;
  logoUrl?: string | null;
  publicavel: boolean;
}

export interface ArtigoHub {
  idArtigo: string;
  titulo: string;
  slugUrl: string;
  categoria: 'neurodivergencia' | 'saudeMentalAura' | 'gestaoEvidencias' | 'politicasBncc';
  tempoLeituraMinutos: number;
  dataPublicacao: string;
  autorNome: string;
  autorCargo: string;
  resumoExecutivo: string;
  conteudoFormatado: string[];
  destaqueCitacao: string;
  tagsSeo: string[];
  tipoMidia: 'artigo' | 'entrevista' | 'relatorio' | 'video';
  imagemCapaUrl?: string;
  fotoAutorUrl?: string;
  videoYoutubeId?: string;
  publicado?: boolean;
  totalLeituras?: number;
}

export interface CarrosselDestaqueHub {
  idDestaque: string;
  tipoItem: 'noticia' | 'video' | 'artigo';
  idReferencia?: string | null;
  tituloExibicao: string;
  subtitulo?: string | null;
  imagemUrl?: string | null;
  linkUrl?: string | null;
  ordem: number;
  ativo: boolean;
  dataInicio?: string | null;
  dataFim?: string | null;
}

export interface ArtigoHubFormulario {
  titulo: string;
  slugUrl: string;
  categoria: ArtigoHub['categoria'];
  tempoLeituraMinutos: number;
  dataPublicacao: string;
  autorNome: string;
  autorCargo: string;
  resumoExecutivo: string;
  conteudoFormatado: string[];
  destaqueCitacao: string;
  tagsSeo: string[];
  tipoMidia: ArtigoHub['tipoMidia'];
  imagemCapaUrl: string;
  fotoAutorUrl: string;
  videoYoutubeId: string;
  publicado: boolean;
}

export interface LinkMidiaDirecionada {
  idLink: string;
  nomeClienteAlvo: string;
  tipoOrgao?: string | null;
  verticalEscolhida: 'educacao360' | 'saudeMentalAura' | 'sinalizacaoEscolar' | 'esgCompliance';
  finalidadeAcesso: 'adesaoAta' | 'propostaTecnica' | 'demonstracaoEvidencias' | 'termoReferencia';
  codigoToken: string;
  urlCompleta: string;
  urlRedirecionamento?: string | null;
  dataCriacao: string;
  dataExpiracao?: string | null;
  contatoResponsavel?: string | null;
  statusAcesso: 'ativo' | 'expirado' | 'pendente';
  visualizacoesRegistradas: number;
}

export interface LinkAnalyticsItem {
  idLink: string;
  nomeClienteAlvo: string;
  codigoToken: string;
  urlCompleta: string;
  urlRedirecionamento?: string | null;
  verticalEscolhida: string;
  statusAcesso: string;
  dataCriacao: string;
  visualizacoesRegistradas: number;
  totalEventos: number;
  ipsUnicos: number;
  viewsHoje: number;
  views7d: number;
  ultimaVisualizacao: string | null;
  _count: { visualizacoes: number };
}

export interface LinkAnalyticsResumo {
  totalLinks: number;
  linksAtivos: number;
  totalViews: number;
  totalEventos: number;
  viewsHoje: number;
  views7d: number;
  comRedirecionamento: number;
}

export interface NotificacaoPainel {
  idNotificacao: string;
  titulo: string;
  mensagem: string;
  categoriaAlerta: 'ataPublica' | 'indicadorSaeb' | 'conformidadeLgpd' | 'suporteTecnico' | 'novoDocumento';
  nivelUrgencia: 'baixa' | 'media' | 'alta';
  horarioRegistro: string;
  foiLida: boolean;
  codigoProtocolo: string;
}

export interface DocumentoRestrito {
  idDocumento: string;
  codigoDocumento: string;
  titulo: string;
  categoriaDocumento: 'ataPreco' | 'termoReferencia' | 'parecerJuridico' | 'relatorioImpacto' | 'manualImplantacao';
  orgaoEmissor: string;
  numeroProcesso: string;
  dataEmissao: string;
  tamanhoArquivoMb: string;
  formatoExtensao: 'pdf' | 'docx' | 'xlsx';
  statusVigencia: 'vigente' | 'arquivado' | 'emHomologacao';
  nivelSigilo: 'reservado' | 'confidencial' | 'institucional';
}

export interface UsuarioSessao {
  idUsuario: string;
  nomeCompleto: string;
  emailInstitucional: string;
  orgaoVinculado: string;
  cargoFuncao: string;
  perfilAcesso: string;
  codigoContratoAta: string;
  ultimoAcessoTimestamp: string;
}
