import { PrioridadeEducacao, CasoSucesso, ArtigoHub, DocumentoRestrito, NotificacaoPainel } from '../types';

export const prioridadesEducacaoData: PrioridadeEducacao[] = [
  {
    idPrioridade: 'prioridade1',
    numeroOrdem: 1,
    titulo: 'Cumprir Políticas e Exigências Legais',
    subtitulo: 'Alinhamento integral à BNCC, PNE, regras do novo Fundeb e ECA Digital',
    desafioGestaoPublica: 'Dificuldade crônica em mapear e comprovar se as diretrizes pedagógicas e habilidades da Base Nacional Comum Curricular estão sendo efetivamente lecionadas e cumpridas em sala de aula em todas as unidades da rede.',
    solucaoProposta: 'O EduHub 360° automatiza o cruzamento de planejamentos docentes, diários de classe e matrizes de habilidades da BNCC, gerando relatórios de conformidade curricular instantâneos para a Secretaria de Educação.',
    indicadoresImpacto: [
      '100% de cobertura curricular auditável em tempo real',
      'Minimização de apontamentos em auditorias de órgãos de controle',
      'Validação automática dos critérios de qualidade e equidade do Fundeb'
    ],
    normaLegalReferencia: 'Lei nº 13.005/2014 (PNE), Resolução CNE/CP nº 2/2017 (BNCC) e Lei nº 14.113/2020 (Fundeb)',
    tagDestaque: 'Conformidade Legal',
    iconeNome: 'ShieldCheck',
    imagemIlustrativaUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80'
  },
  {
    idPrioridade: 'prioridade2',
    numeroOrdem: 2,
    titulo: 'Melhorar Indicadores de Aprendizagem',
    subtitulo: 'Elevação da proficiência em Língua Portuguesa e Matemática com foco no Saeb e Ideb',
    desafioGestaoPublica: 'Diagnósticos tardios de defasagem que chegam apenas ao final do ano letivo ou após a divulgação das notas do Saeb, impossibilitando intervenções pedagógicas tempestivas.',
    solucaoProposta: 'Ciclos de avaliações diagnósticas formativas integradas com matrizes de referência, permitindo identificar gargalos de alfabetização e fluência leitora logo nas primeiras semanas de aula.',
    indicadoresImpacto: [
      'Geração de planos de intervenção pedagógica individualizados e por turma',
      'Acompanhamento nominal da evolução de proficiência do estudante',
      'Simulados calibrados pela Teoria de Resposta ao Item (TRI)'
    ],
    normaLegalReferencia: 'Portaria MEC nº 250/2021 e Sistema de Avaliação da Educação Básica (Saeb)',
    tagDestaque: 'Proficiência & IDEB',
    iconeNome: 'TrendingUp',
    imagemIlustrativaUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80'
  },
  {
    idPrioridade: 'prioridade3',
    numeroOrdem: 3,
    titulo: 'Reduzir Desigualdades no Território',
    subtitulo: 'Garantia de equidade entre escolas centrais, rurais, periféricas e comunidades tradicionais',
    desafioGestaoPublica: 'Disparidade invisível de desempenho e recursos pedagógicos entre escolas urbanas de grande porte e unidades rurais/periféricas, gerando distorção idade-série acumulada.',
    solucaoProposta: 'Mapeamento georreferenciado e socioeconômico de vulnerabilidades de aprendizagem, direcionando reforço escolar, materiais didáticos específicos e apoio psicopedagógico para onde há maior necessidade.',
    indicadoresImpacto: [
      'Equalização dos índices de fluência leitora entre campo e cidade',
      'Identificação precoce de risco de evasão e infrequência escolar',
      'Gestão inclusiva com suporte a estudantes com deficiência e neurodivergentes'
    ],
    normaLegalReferencia: 'Objetivo de Desenvolvimento Sustentável ODS 4 (Educação Inclusiva e Equitativa)',
    tagDestaque: 'Equidade Territorial',
    iconeNome: 'Users',
    imagemIlustrativaUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80'
  },
  {
    idPrioridade: 'prioridade4',
    numeroOrdem: 4,
    titulo: 'Transformar Dados em Decisões Estratégicas',
    subtitulo: 'Fim dos relatórios em papel e planilhas dispersas com inteligência analítica centralizada',
    desafioGestaoPublica: 'Secretários e diretores sobrecarregados com centenas de planilhas desconexas, atrasando decisões orçamentárias e alocação de profissionais de apoio.',
    solucaoProposta: 'Cockpit executivo centralizado que consolida dados de frequência, rendimento, infraestrutura escolar, merenda e saúde mental escolar em painéis visuais intuitivos.',
    indicadoresImpacto: [
      'Decisões baseadas em dados em menos de 48 horas úteis',
      'Redução de 75% no tempo gasto pela equipe técnica na compilação de dados',
      'Projeção preditiva de retenção e fluxo escolar para o ano subsequente'
    ],
    normaLegalReferencia: 'Lei nº 14.129/2021 (Governo Digital e Eficiência Pública)',
    tagDestaque: 'Inteligência de Dados',
    iconeNome: 'BarChart3',
    imagemIlustrativaUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80'
  },
  {
    idPrioridade: 'prioridade5',
    numeroOrdem: 5,
    titulo: 'Produzir Evidências para Avaliação',
    subtitulo: 'Rastreabilidade auditável de cada investimento e programa pedagógico implementado',
    desafioGestaoPublica: 'Insegurança jurídica perante TribmunicipioExemplos de Contas (TCE/CGU) para comprovar a efetividade e o nexo de causalidade dos investimentos educacionais contratados.',
    solucaoProposta: 'Relatórios técnicos com metodologia de avaliação de impacto pré e pós-intervenção, com logs imutáveis, assinaturas digitais e dossiês de prestação de contas prontos para fiscalização.',
    indicadoresImpacto: [
      'Documentação técnica completa para defesas em auditorias de controle externo',
      'Cálculo do Retorno Social sobre o Investimento (SROI) em educação',
      'Armazenamento seguro em nuvem com conformidade total à LGPD e ECA Digital'
    ],
    normaLegalReferencia: 'Normas de Auditoria Operacional do TCU e Resoluções dos TribmunicipioExemplos de Contas Estaduais',
    tagDestaque: 'Segurança Jurídica',
    iconeNome: 'FileCheck2',
    imagemIlustrativaUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80'
  }
];

export const casosSucessoData: CasoSucesso[] = [
  {
    idCaso: 'casoMunicipioExemploMg',
    clienteNome: 'Prefeitura de um município do Noroeste de MG',
    tipoEntidade: 'publica',
    localizacao: 'Noroeste de Minas Gerais',
    anoInicio: '2022',
    escopoGeral: 'Implantação do ecossistema de diagnóstico contínuo de aprendizagem, monitoramento de fluência leitora e nivelamento de equidade pedagógica na rede municipal de ensino.',
    destaqueMetrico: 'Padronização diagnóstica em 100% das unidades municipais com consolidação trimestral de evidências de evolução pedagógica.',
    descricaoContida: 'Parceria institucional e técnica focada na estruturação de evidências de aprendizagem, capacitação de gestores e cumprimento rigoroso das metas de proficiência da rede.',
    modalidadeContratacao: 'Adesão Formal à Ata de Registro de Preços Pública Vigente',
    statusAta: 'emExecucao',
    imagemCapaUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80'
  },
  {
    idCaso: 'casoRedePrivadaCentroOeste',
    clienteNome: 'Rede Privada Regional de Educação Básica',
    tipoEntidade: 'privada',
    localizacao: 'Região Centro-Oeste / Sudeste',
    anoInicio: '2021',
    escopoGeral: 'Modernização de processos de avaliação diagnóstica, suporte ao acolhimento de alunos neurodivergentes e acompanhamento de rotinas pedagógicas.',
    destaqueMetrico: 'Redução do tempo de consolidação avaliativa e ampliação da retenção de matrículas com suporte individualizado.',
    descricaoContida: 'Atuação discreta na estruturação de planos de desenvolvimento individual (PDI) e integração de métricas de saúde emocional escolar.',
    modalidadeContratacao: 'Contrato de Serviços Técnicos Especializados',
    statusAta: 'renovado',
    imagemCapaUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
  },
  {
    idCaso: 'casoConsorcioIntermunicipal',
    clienteNome: 'Consórcio Intermunicipal de Desenvolvimento Regional',
    tipoEntidade: 'consorcio',
    localizacao: 'Minas Gerais e Goiás',
    anoInicio: '2023',
    escopoGeral: 'Padronização de indicadores de gestão educacional e compartilhamento de atas públicas para municípios de pequeno e médio porte.',
    destaqueMetrico: 'Economia de escala na contratação pública e alinhamento de 14 secretarias municipais às diretrizes de equidade.',
    descricaoContida: 'Solução consorciada viabilizando acesso a tecnologia educacional de alto nível com total segurança jurídica e conformidade à Lei 14.133/2021.',
    modalidadeContratacao: 'Adesão Consorciada com Ata Compartilhada',
    statusAta: 'vigente',
    imagemCapaUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'
  }
];

export const artigosHubData: ArtigoHub[] = [
  {
    idArtigo: 'artigoNeurodivergenciaPoliticasPublicas',
    titulo: 'Políticas Públicas de Neurodivergência na Educação Básica: Como Estruturar o PDI com Validade Técnica',
    slugUrl: 'politicas-publicas-neurodivergencia-pdi',
    categoria: 'neurodivergencia',
    tempoLeituraMinutos: 6,
    dataPublicacao: '24 de Outubro de 2024',
    autorNome: 'Ana Ribeiro',
    autorCargo: 'Consultora de Políticas Inclusivas e Neurodesenvolvimento da Acme',
    resumoExecutivo: 'Diretrizes práticas para Secretarias de Educação implementarem o Plano de Desenvolvimento Individualizado (PDI) para estudantes com TEA, TDAH e altas habilidades, superando a burocracia documental.',
    conteudoFormatado: [
      'A inclusão de estudantes neurodivergentes não se resume à matrícula formal; exige a garantia do direito à aprendizagem por meio de adaptações curriculares sistematizadas e mensuráveis.',
      'O Plano de Desenvolvimento Individualizado (PDI) deve ser tratado como um instrumento vivo de mediação pedagógica, e não como mera formalidade cartorial para arquivo.',
      'O Sistema Acme estrutura fluxos digitais que conectam o professor regente, o profissional do Atendimento Educacional Especializado (AEE) e a família, registrando cada flexibilização de conteúdo com logs protegidos por sigilo ético e LGPD.'
    ],
    destaqueCitacao: 'A inclusão escolar não é um favor concedido, é um direito legal garantido que só se materializa quando há diagnóstico pedagógico e intervenção estruturada.',
    tagsSeo: ['Políticas de Neurodivergência', 'TEA na Escola', 'PDI Digital', 'Inclusão Educacional', 'Educação Especial'],
    tipoMidia: 'artigo',
    imagemCapaUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
    fotoAutorUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
  },
  {
    idArtigo: 'entrevistaBeatrizEquidadeTerritorial',
    titulo: 'Entrevista Exclusiva com Beatriz Costa: "Equidade Escolar é Identificar Onde o Território Precisa de Mais Apoio"',
    slugUrl: 'entrevista-beatriz-costa-equidade-gestao-educacional',
    categoria: 'politicasBncc',
    tempoLeituraMinutos: 8,
    dataPublicacao: '12 de Novembro de 2024',
    autorNome: 'Beatriz Costa',
    autorCargo: 'Especialista em Gestão de Equidade Escolar e Diagnóstico Territorial',
    resumoExecutivo: 'Em conversa aprofundada, Beatriz Costa detalha como redes municipais podem usar dados georreferenciados para combater o abismo de aprendizagem entre escolas rurais e urbanas.',
    conteudoFormatado: [
      'Ao analisar o histórico de mais de 2 décadas da Acme no apoio a gestores, percebemos que o maior erro na gestão pública é aplicar a mesma receita pedagógica para realidades socioeconômicas diametralmente opostas dentro do mesmo município.',
      'Quando uma Secretaria tem em mãos um mapa visual de proficiência por habilidade da BNCC, o investimento em formação continuada deixa de ser genérico e passa a ser cirúrgico.',
      'A metodologia Acme 360° permite que o gestor comprove perante a comunidade e os órgãos de controle que os recursos do Fundeb foram aplicados onde geram o maior impacto social.'
    ],
    destaqueCitacao: 'Não existe qualidade educacional sustentável se 30% das escolas rurais da rede continuarem invisíveis nas estatísticas de fluência.',
    tagsSeo: ['Gestão de Equidade', 'BNCC na Prática', 'Fundeb e Qualidade', 'Saeb Municipal', 'Entrevista Educacional'],
    tipoMidia: 'entrevista',
    imagemCapaUrl: 'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=800&q=80',
    fotoAutorUrl: 'https://images.unsplash.com/photo-1580894732412-2591632d431c?auto=format&fit=crop&w=200&q=80'
  },
  {
    idArtigo: 'artigoSaudeMentalIaAura',
    titulo: 'Inteligência Artificial Ética na Saúde Mental Escolar: Conheça o Módulo Aura',
    slugUrl: 'ia-saude-mental-escola-modulo-aura',
    categoria: 'saudeMentalAura',
    tempoLeituraMinutos: 7,
    dataPublicacao: '05 de Dezembro de 2024',
    autorNome: 'Equipe de Inovação Acme',
    autorCargo: 'Divisão de Tecnologia e Inteligência Pedagógica',
    resumoExecutivo: 'Apresentação do ecossistema Aura, a solução proprietária de suporte preventivo ao bem-estar socioemocional e identificação precoce de sobrecarga de alunos e educadores.',
    conteudoFormatado: [
      'O Módulo Aura foi concebido com uma premissa inegociável: a inteligência artificial não faz diagnósticos clínicos nem substitui psicólogos ou orientadores escolares.',
      'Sua função é analisar padrões agregados e anônimos de engajamento, frequência e diários socioemocionais para emitir alertas precoces de vulnerabilidade antes que o estudante entre em crise ou abandone a escola.',
      'Com total respeito ao ECA Digital e à LGPD, o Aura oferece roteiros pedagógicos de acolhimento e escuta ativa prontos para a equipe escolar intervir com empatia e técnica.'
    ],
    destaqueCitacao: 'A tecnologia ética serve para humanizar a escola, dando visibilidade a quem está em silêncio antes que o sofrimento se transforme em evasão.',
    tagsSeo: ['IA Saúde Mental', 'Módulo Aura Acme', 'Bem-Estar Escolar', 'Acolhimento Socioemocional', 'ECA Digital'],
    tipoMidia: 'artigo',
    imagemCapaUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    fotoAutorUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80'
  },
  {
    idArtigo: 'entrevistaAnaRibeiroInclusaoPratica',
    titulo: 'Entrevista com Ana Ribeiro: "Como a Tecnologia Desonera o Professor no Atendimento Inclusivo"',
    slugUrl: 'entrevista-ana-ribeiro-tecnologia-inclusao-docente',
    categoria: 'neurodivergencia',
    tempoLeituraMinutos: 5,
    dataPublicacao: '18 de Janeiro de 2025',
    autorNome: 'Ana Ribeiro',
    autorCargo: 'Consultora de Políticas Inclusivas e Neurodesenvolvimento',
    resumoExecutivo: 'Reflexões sobre a sobrecarga docente e como formulários inteligentes reduzem em 80% o tempo burocrático de confecção de relatórios de adaptação curricular.',
    conteudoFormatado: [
      'O professor não pode passar o fim de semana preenchendo relatórios manuais de 15 páginas para cada aluno com laudo. O foco dele precisa estar no vínculo humano e na mediação da aula.',
      'A automação do PDI dentro da plataforma Acme permite que o docente selecione as competências trabalhadas com sugestões pedagógicas validadas cientificamente.',
      'Isso gera tranquilidade para o educador, segurança jurídica para o gestor e um registro transparente para a família do estudante neurodivergente.'
    ],
    destaqueCitacao: 'Quando simplificamos a documentação legal, devolvemos ao professor o tempo mais valioso: o tempo de olhar nos olhos do aluno.',
    tagsSeo: ['Acolhimento Neurodivergente', 'Carga Horária Docente', 'AEE Inclusivo', 'Tecnologia Assistiva'],
    tipoMidia: 'entrevista',
    imagemCapaUrl: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=800&q=80',
    fotoAutorUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
  }
];

export const documentosRestritosData: DocumentoRestrito[] = [
  {
    idDocumento: 'docAtaPrecoEducacao2024',
    codigoDocumento: 'ARP-ACME-2024/09',
    titulo: 'Ata de Registro de Preços nº 09/2024 - Sistema de Gestão Educacional 360° e Diagnóstico Contínuo',
    categoriaDocumento: 'ataPreco',
    orgaoEmissor: 'Órgão Gerenciador Público Estadual / Regional',
    numeroProcesso: 'Processo Licitatório nº 142/2024 - Pregão Eletrônico',
    dataEmissao: '15/03/2024',
    tamanhoArquivoMb: '4.8 MB',
    formatoExtensao: 'pdf',
    statusVigencia: 'vigente',
    nivelSigilo: 'reservado'
  },
  {
    idDocumento: 'docMinutaTermoReferencia2024',
    codigoDocumento: 'TR-PADRAO-14133',
    titulo: 'Minuta Editável de Termo de Referência para Adesão por Carona (Lei 14.133/2021)',
    categoriaDocumento: 'termoReferencia',
    orgaoEmissor: 'Assessoria Jurídica e Técnica Acme',
    numeroProcesso: 'Modelo Técnico-Normativo 2024.B',
    dataEmissao: '10/01/2024',
    tamanhoArquivoMb: '1.2 MB',
    formatoExtensao: 'docx',
    statusVigencia: 'vigente',
    nivelSigilo: 'institucional'
  },
  {
    idDocumento: 'docParecerJuridicoConformidade',
    codigoDocumento: 'PAR-JUR-2024/11',
    titulo: 'Parecer Jurídico sobre Legalidade de Adesão Tardia e Limites de Quantitativos em Atas de Registro de Preços',
    categoriaDocumento: 'parecerJuridico',
    orgaoEmissor: 'Consultoria Especializada em Direito Público e Administrativo',
    numeroProcesso: 'Parecer Referencial nº 088/2024',
    dataEmissao: '22/04/2024',
    tamanhoArquivoMb: '2.4 MB',
    formatoExtensao: 'pdf',
    statusVigencia: 'vigente',
    nivelSigilo: 'reservado'
  },
  {
    idDocumento: 'docRelatorioImpactoMunicipioExemplo2023',
    codigoDocumento: 'REL-TEC-MUN-23',
    titulo: 'Dossiê Técnico Consolidado de Evolução de Fluência Leitora e Diagnóstico Pedagógico - Rede Município Exemplo',
    categoriaDocumento: 'relatorioImpacto',
    orgaoEmissor: 'Núcleo de Avaliação e Evidências Acme',
    numeroProcesso: 'Contrato nº 031/2022 - Acompanhamento Ano II',
    dataEmissao: '18/12/2023',
    tamanhoArquivoMb: '7.9 MB',
    formatoExtensao: 'pdf',
    statusVigencia: 'vigente',
    nivelSigilo: 'confidencial'
  },
  {
    idDocumento: 'docManualImplantacaoAura',
    codigoDocumento: 'MAN-IMP-AURA-V2',
    titulo: 'Protocolo de Implantação e Governança de Dados do Módulo de Apoio Socioemocional Aura',
    categoriaDocumento: 'manualImplantacao',
    orgaoEmissor: 'Comitê de Ética e Tecnologia Acme',
    numeroProcesso: 'Diretriz Técnica ESG-2024',
    dataEmissao: '08/02/2024',
    tamanhoArquivoMb: '3.1 MB',
    formatoExtensao: 'pdf',
    statusVigencia: 'vigente',
    nivelSigilo: 'reservado'
  }
];

export const notificacoesIniciaisData: NotificacaoPainel[] = [
  {
    idNotificacao: 'notif001',
    titulo: 'Publicação de Aditivo de Vigência de Ata',
    mensagem: 'A Ata de Registro de Preços ARP-ACME-2024/09 teve sua vigência prorrogada por mais 12 meses, garantindo margem para novas adesões municipais.',
    categoriaAlerta: 'ataPublica',
    nivelUrgencia: 'alta',
    horarioRegistro: 'Hoje às 08:30',
    foiLida: false,
    codigoProtocolo: 'PROT-ATA-9921'
  },
  {
    idNotificacao: 'notif002',
    titulo: 'Relatório Trimestral do Saeb Disponível',
    mensagem: 'Os dados consolidados da avaliação diagnóstica do 3º trimestre foram compilados no painel de evidências.',
    categoriaAlerta: 'indicadorSaeb',
    nivelUrgencia: 'media',
    horarioRegistro: 'Ontem às 16:45',
    foiLida: false,
    codigoProtocolo: 'PROT-SAEB-8840'
  },
  {
    idNotificacao: 'notif003',
    titulo: 'Auditoria Semestral LGPD e ECA Digital Concluída',
    mensagem: 'Relatório de conformidade atesta 100% de anonimização e conformidade no armazenamento de dados de alunos menores de idade.',
    categoriaAlerta: 'conformidadeLgpd',
    nivelUrgencia: 'baixa',
    horarioRegistro: '28/08/2026 às 11:20',
    foiLida: true,
    codigoProtocolo: 'PROT-LGPD-1029'
  },
  {
    idNotificacao: 'notif004',
    titulo: 'Nova Minuta de Termo de Referência Disponibilizada',
    mensagem: 'Adicionada minuta compatibilizada com o Decreto Federal nº 11.462/2023 para contratações diretas e caronas.',
    categoriaAlerta: 'novoDocumento',
    nivelUrgencia: 'baixa',
    horarioRegistro: '25/08/2026 às 14:10',
    foiLida: true,
    codigoProtocolo: 'PROT-DOC-7712'
  }
];
