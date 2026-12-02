import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

const prisma = new PrismaClient();
const isProd = process.env.NODE_ENV === 'production';
const resetSenhas = process.env.SEED_RESET_PASSWORDS === 'true';
const superEmail = (process.env.SUPERADMIN_EMAIL || 'superadmin@acme-educacao.example').trim().toLowerCase();

if (isProd && process.env.SEED_ALLOW_PRODUCTION !== 'true') {
  console.error(
    'Seed recusado em produção: apaga conteúdo CMS. Defina SEED_ALLOW_PRODUCTION=true somente em bootstrap controlado.'
  );
  process.exit(1);
}

const M = {
  heroInstitucional: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80',
  heroInclusao: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
  heroCompliance: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
  heroCaseMunicipioExemplo: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  heroEducacao: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  artigoNeuro: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
  artigoEquidade: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80',
  artigoAura: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  artigoLgpd: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80',
  artigoSaeb: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  artigoVideo: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
  artigoLei: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
  artigoPdi: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  artigoCase: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
  ig1: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80',
  ig2: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  ig3: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80',
  ig4: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  ig5: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
  ig6: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
  autorAnaRibeiro: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
  autorBeatriz: 'https://images.unsplash.com/photo-1580894732412-2591632d431c?auto=format&fit=crop&w=200&q=80',
  autorEquipe: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80',
  autorCarlos: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
  autorMarina: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
  autorRoberto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
};

async function criarPdfPlaceholder(caminho: string, titulo: string) {
  fs.mkdirSync(path.dirname(caminho), { recursive: true });
  return new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument();
    const stream = fs.createWriteStream(caminho);
    doc.pipe(stream);
    doc.fontSize(16).text(titulo, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text('Documento de demonstração — Portal Acme Educação.');
    doc.end();
    stream.on('finish', () => resolve());
    stream.on('error', reject);
  });
}

async function main() {
  console.log('Iniciando seed Acme...');

  const senhaDemoDev = await bcrypt.hash('demo2024', 8);
  const senhaAleatoriaProd = isProd
    ? await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12)
    : senhaDemoDev;
  const storagePath = process.env.STORAGE_PATH || path.join(process.cwd(), 'storage');

  const usuarios = [
    {
      nomeCompleto: 'Dr. Roberto Magalhães',
      emailInstitucional: 'gestor.educacao@municipio-exemplo.mg.gov.br',
      orgaoVinculado: 'Secretaria Municipal de Educação de Município Exemplo - MG',
      cargoFuncao: 'Superintendente de Gestão Educacional',
      perfilAcesso: 'gestorPublico',
      codigoContratoAta: 'ARP-ACM-2024/09',
    },
    {
      nomeCompleto: 'Profa. Dra. Mariana Alves',
      emailInstitucional: 'mariana.alves@redeprivada.edu.br',
      orgaoVinculado: 'Rede Regional de Ensino Básico',
      cargoFuncao: 'Coordenadora Pedagógica de Inclusão',
      perfilAcesso: 'equipePedagogica',
      codigoContratoAta: 'CONTRATO-ACM-PRIV-2023',
    },
    {
      nomeCompleto: 'Marina Duarte',
      emailInstitucional: 'admin@acme-educacao.example',
      orgaoVinculado: 'Acme Educação — Matriz',
      cargoFuncao: 'Diretoria Executiva',
      perfilAcesso: 'administrador',
      codigoContratoAta: null,
    },
    {
      nomeCompleto: 'Rafael Mendes',
      emailInstitucional: 'rafael.mendes@acme-educacao.example',
      orgaoVinculado: 'Acme Educação — Compliance',
      cargoFuncao: 'Auditor de Governança',
      perfilAcesso: 'gerente',
      codigoContratoAta: null,
    },
  ];

  const usuariosCriados: Record<string, string> = {};
  for (const u of usuarios) {
    const existente = await prisma.tabelaUsuario.findUnique({
      where: { emailInstitucional: u.emailInstitucional },
    });
    let user;
    if (!existente) {
      user = await prisma.tabelaUsuario.create({
        data: {
          ...u,
          senhaHash: isProd ? senhaAleatoriaProd : senhaDemoDev,
          senhaPendenteDefinicao: isProd,
        },
      });
    } else if (!isProd || resetSenhas) {
      user = await prisma.tabelaUsuario.update({
        where: { emailInstitucional: u.emailInstitucional },
        data: { senhaHash: senhaDemoDev, senhaPendenteDefinicao: false },
      });
    } else {
      user = existente;
    }
    usuariosCriados[u.emailInstitucional] = user.idUsuario;
  }

  // Super administrador (acesso total)
  const superExistente = await prisma.tabelaUsuario.findUnique({
    where: { emailInstitucional: superEmail },
  });
  if (!isProd) {
    const devPass = process.env.SUPERADMIN_DEV_PASSWORD || '1234567890';
    const superHash = await bcrypt.hash(devPass, 8);
    const superUser = await prisma.tabelaUsuario.upsert({
      where: { emailInstitucional: superEmail },
      create: {
        nomeCompleto: 'Administrador Demo',
        emailInstitucional: superEmail,
        orgaoVinculado: 'Acme Educação — TI',
        cargoFuncao: 'Administrador',
        perfilAcesso: 'administrador',
        codigoContratoAta: null,
        senhaHash: superHash,
        senhaPendenteDefinicao: false,
      },
      update: {
        senhaHash: superHash,
        senhaPendenteDefinicao: false,
        perfilAcesso: 'administrador',
        nomeCompleto: 'Administrador Demo',
        estaAtivo: true,
      },
    });
    usuariosCriados[superEmail] = superUser.idUsuario;
  } else if (!superExistente) {
    const placeholder = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
    const superUser = await prisma.tabelaUsuario.create({
      data: {
        nomeCompleto: 'Administrador Demo',
        emailInstitucional: superEmail,
        orgaoVinculado: 'Acme Educação — TI',
        cargoFuncao: 'Administrador',
        perfilAcesso: 'administrador',
        codigoContratoAta: null,
        senhaHash: placeholder,
        senhaPendenteDefinicao: true,
      },
    });
    usuariosCriados[superEmail] = superUser.idUsuario;
  } else {
    await prisma.tabelaUsuario.update({
      where: { emailInstitucional: superEmail },
      data: {
        perfilAcesso: 'administrador',
        estaAtivo: true,
      },
    });
    usuariosCriados[superEmail] = superExistente.idUsuario;
  }

  const prioridades = [
    {
      numeroOrdem: 1,
      titulo: 'Cumprir Políticas e Exigências Legais',
      subtitulo: 'Alinhamento integral à BNCC, PNE, regras do novo Fundeb e ECA Digital',
      desafioGestaoPublica:
        'Dificuldade crônica em mapear e comprovar se as diretrizes pedagógicas e habilidades da BNCC estão sendo efetivamente lecionadas em sala de aula em todas as unidades da rede.',
      solucaoProposta:
        'O EduHub 360° automatiza o cruzamento de planejamentos docentes, diários de classe e matrizes de habilidades da BNCC, gerando relatórios de conformidade curricular instantâneos.',
      indicadoresImpacto: [
        '100% de cobertura curricular auditável em tempo real',
        'Minimização de apontamentos em auditorias de órgãos de controle',
        'Validação automática dos critérios de qualidade e equidade do Fundeb',
      ],
      normaLegalReferencia: 'Lei nº 13.005/2014 (PNE), Resolução CNE/CP nº 2/2017 (BNCC) e Lei nº 14.113/2020 (Fundeb)',
      tagDestaque: 'Conformidade Legal',
      iconeNome: 'ShieldCheck',
    },
    {
      numeroOrdem: 2,
      titulo: 'Melhorar Indicadores de Aprendizagem',
      subtitulo: 'Elevação da proficiência em Língua Portuguesa e Matemática com foco no Saeb e Ideb',
      desafioGestaoPublica:
        'Diagnósticos tardios de defasagem que chegam apenas ao final do ano letivo ou após a divulgação das notas do Saeb.',
      solucaoProposta:
        'Ciclos de avaliações diagnósticas formativas integradas com matrizes de referência, permitindo identificar gargalos de alfabetização e fluência leitora.',
      indicadoresImpacto: [
        'Planos de intervenção pedagógica individualizados e por turma',
        'Acompanhamento nominal da evolução de proficiência do estudante',
        'Simulados calibrados pela Teoria de Resposta ao Item (TRI)',
      ],
      normaLegalReferencia: 'Portaria MEC nº 250/2021 e Sistema de Avaliação da Educação Básica (Saeb)',
      tagDestaque: 'Proficiência & IDEB',
      iconeNome: 'TrendingUp',
    },
    {
      numeroOrdem: 3,
      titulo: 'Reduzir Desigualdades no Território',
      subtitulo: 'Garantia de equidade entre escolas centrais, rurais, periféricas e comunidades tradicionais',
      desafioGestaoPublica:
        'Disparidade invisível de desempenho e recursos pedagógicos entre escolas urbanas e unidades rurais/periféricas.',
      solucaoProposta:
        'Mapeamento georreferenciado e socioeconômico de vulnerabilidades de aprendizagem, direcionando reforço escolar e apoio psicopedagógico.',
      indicadoresImpacto: [
        'Equalização dos índices de fluência leitora entre campo e cidade',
        'Identificação precoce de risco de evasão e infrequência escolar',
        'Gestão inclusiva com suporte a estudantes com deficiência e neurodivergentes',
      ],
      normaLegalReferencia: 'Objetivo de Desenvolvimento Sustentável ODS 4 (Educação Inclusiva e Equitativa)',
      tagDestaque: 'Equidade Territorial',
      iconeNome: 'Users',
    },
    {
      numeroOrdem: 4,
      titulo: 'Transformar Dados em Decisões Estratégicas',
      subtitulo: 'Fim dos relatórios em papel e planilhas dispersas com inteligência analítica centralizada',
      desafioGestaoPublica:
        'Secretários e diretores sobrecarregados com centenas de planilhas desconexas, atrasando decisões orçamentárias.',
      solucaoProposta:
        'Cockpit executivo centralizado que consolida dados de frequência, rendimento, infraestrutura escolar e saúde mental escolar.',
      indicadoresImpacto: [
        'Decisões baseadas em dados em menos de 48 horas úteis',
        'Redução de 75% no tempo gasto na compilação de dados',
        'Projeção preditiva de retenção e fluxo escolar',
      ],
      normaLegalReferencia: 'Lei nº 14.129/2021 (Governo Digital e Eficiência Pública)',
      tagDestaque: 'Inteligência de Dados',
      iconeNome: 'BarChart3',
    },
    {
      numeroOrdem: 5,
      titulo: 'Produzir Evidências para Avaliação',
      subtitulo: 'Rastreabilidade auditável de cada investimento e programa pedagógico implementado',
      desafioGestaoPublica:
        'Insegurança jurídica perante TribmunicipioExemplos de Contas para comprovar a efetividade dos investimentos educacionais.',
      solucaoProposta:
        'Relatórios técnicos com metodologia de avaliação de impacto pré e pós-intervenção, com logs imutáveis e dossiês de prestação de contas.',
      indicadoresImpacto: [
        'Documentação técnica completa para defesas em auditorias de controle externo',
        'Metodologia SROI aplicada a programas pedagógicos',
        'Trilha de auditoria digital com assinatura e carimbo de tempo',
      ],
      normaLegalReferencia: 'Instruções Normativas TCU e Lei de Acesso à Informação (Lei nº 12.527/2011)',
      tagDestaque: 'Segurança Jurídica',
      iconeNome: 'FileCheck2',
    },
  ];

  await prisma.tabelaPrioridadeEducacao.deleteMany();
  for (const p of prioridades) {
    await prisma.tabelaPrioridadeEducacao.create({ data: { ...p, ativo: true } });
  }

  const parceiros = [
    { nomeParceiro: 'Rede Confessional Parceira', ordemExibicao: 1, descricaoCurta: 'Parceria em educação inclusiva' },
    { nomeParceiro: 'Consórcio Intermunicipal MG', ordemExibicao: 2 },
    { nomeParceiro: 'Prefeitura de Município Exemplo - MG', ordemExibicao: 3 },
    { nomeParceiro: 'Instituto Parceiro de Neurodiversidade', ordemExibicao: 4 },
  ];

  await prisma.tabelaParceiro.deleteMany();
  for (const p of parceiros) {
    await prisma.tabelaParceiro.create({ data: { ...p, ativo: true } });
  }

  const clienteMunicipioExemplo = await prisma.tabelaCliente.upsert({
    where: { idCliente: '00000000-0000-0000-0000-000000000001' },
    create: {
      idCliente: '00000000-0000-0000-0000-000000000001',
      nomeCliente: 'Prefeitura de um município do Noroeste de MG',
      tipoEntidade: 'publica',
      localizacao: 'Noroeste de Minas Gerais',
      uf: 'MG',
      publicavel: true,
    },
    update: {},
  });

  await prisma.tabelaCaseSucesso.deleteMany();
  await prisma.tabelaCaseSucesso.createMany({
    data: [
      {
        idCliente: clienteMunicipioExemplo.idCliente,
        clienteNome: 'Prefeitura de um município do Noroeste de MG',
        tipoEntidade: 'publica',
        localizacao: 'Noroeste de Minas Gerais',
        anoInicio: '2022',
        escopoGeral: 'Ecossistema de diagnóstico contínuo de aprendizagem e monitoramento de fluência leitora.',
        destaqueMetrico: 'Padronização diagnóstica em 100% das unidades municipais.',
        descricaoContida: 'Parceria institucional focada em evidências de aprendizagem e cumprimento de metas de proficiência.',
        modalidadeContratacao: 'Adesão à Ata de Registro de Preços',
        statusAta: 'emExecucao',
        publicavel: true,
        imagemCapaUrl: M.artigoCase,
      },
      {
        clienteNome: 'Rede Privada Regional de Educação Básica',
        tipoEntidade: 'privada',
        localizacao: 'Centro-Oeste / Sudeste',
        anoInicio: '2021',
        escopoGeral: 'Modernização de avaliação diagnóstica e suporte a alunos neurodivergentes.',
        destaqueMetrico: 'Redução do tempo de consolidação avaliativa.',
        descricaoContida: 'Atuação discreta na estruturação de PDIs e métricas de saúde emocional escolar.',
        modalidadeContratacao: 'Contrato de Serviços Técnicos',
        statusAta: 'renovado',
        publicavel: true,
      },
      {
        clienteNome: 'Consórcio Intermunicipal de Desenvolvimento Regional',
        tipoEntidade: 'consorcio',
        localizacao: 'Minas Gerais e Goiás',
        anoInicio: '2023',
        escopoGeral: 'Padronização de indicadores e compartilhamento de atas públicas.',
        destaqueMetrico: 'Alinhamento de 14 secretarias municipais.',
        descricaoContida: 'Solução consorciada com segurança jurídica Lei 14.133/2021.',
        modalidadeContratacao: 'Adesão Consorciada',
        statusAta: 'vigente',
        publicavel: true,
      },
    ],
  });

  await prisma.tabelaArtigoHub.deleteMany();
  const artigos = [
    {
      titulo: 'Políticas Públicas de Neurodivergência na Educação Básica',
      slugUrl: 'politicas-publicas-neurodivergencia-pdi',
      categoria: 'neurodivergencia',
      autorNome: 'Ana Ribeiro',
      autorCargo: 'Consultora de Políticas Inclusivas',
      resumoExecutivo: 'Diretrizes práticas para implementação do PDI com validade técnica e conformidade com a BNCC.',
      conteudoFormatado: ['A inclusão exige adaptações curriculares sistematizadas.', 'O PDI é instrumento vivo de mediação pedagógica.'],
      tagsSeo: ['Neurodivergência', 'PDI', 'Inclusão'],
      tipoMidia: 'artigo',
      imagemCapaUrl: M.artigoNeuro,
      fotoAutorUrl: M.autorAnaRibeiro,
      tempoLeituraMinutos: 6,
      publicado: true,
    },
    {
      titulo: 'Entrevista com Beatriz Costa: Equidade Escolar Territorial',
      slugUrl: 'entrevista-beatriz-costa-equidade-gestao-educacional',
      categoria: 'politicasBncc',
      autorNome: 'Beatriz Costa',
      autorCargo: 'Especialista em Equidade Escolar',
      resumoExecutivo: 'Como usar dados georreferenciados para combater desigualdades entre escolas rurais e urbanas.',
      conteudoFormatado: ['O maior erro é aplicar a mesma receita para realidades opostas.'],
      tagsSeo: ['Equidade', 'BNCC', 'Fundeb'],
      tipoMidia: 'entrevista',
      videoYoutubeId: 'dQw4w9WgXcQ',
      imagemCapaUrl: M.artigoEquidade,
      fotoAutorUrl: M.autorBeatriz,
      tempoLeituraMinutos: 8,
      publicado: true,
    },
    {
      titulo: 'Módulo Aura: IA Ética para Saúde Mental Escolar',
      slugUrl: 'ia-saude-mental-escola-modulo-aura',
      categoria: 'saudeMentalAura',
      autorNome: 'Equipe Acme',
      autorCargo: 'Inovação Pedagógica',
      resumoExecutivo: 'Suporte preventivo ao bem-estar socioemocional escolar com total respeito ao ECA Digital.',
      conteudoFormatado: ['A IA não faz diagnósticos clínicos.', 'Alertas precoces de vulnerabilidade.'],
      tagsSeo: ['Aura', 'Saúde Mental', 'ECA Digital'],
      tipoMidia: 'artigo',
      imagemCapaUrl: M.artigoAura,
      fotoAutorUrl: M.autorEquipe,
      tempoLeituraMinutos: 7,
      publicado: true,
    },
    {
      titulo: 'ECA Digital e LGPD na Gestão Escolar Municipal',
      slugUrl: 'eca-digital-lgpd-gestao-escolar',
      categoria: 'gestaoEvidencias',
      autorNome: 'Rafael Mendes',
      autorCargo: 'Auditor de Governança Acme',
      resumoExecutivo: 'Guia executivo para conformidade na proteção de dados de menores em sistemas educacionais.',
      conteudoFormatado: ['A LGPD exige bases legais claras para tratamento de dados escolares.', 'O ECA Digital reforça o dever de proteção integral.'],
      tagsSeo: ['LGPD', 'ECA Digital', 'Compliance'],
      tipoMidia: 'artigo',
      imagemCapaUrl: M.artigoLgpd,
      fotoAutorUrl: M.autorCarlos,
      tempoLeituraMinutos: 9,
      publicado: true,
    },
    {
      titulo: 'Saeb 2024: Como Ler o Mapa de Proficiência da Sua Rede',
      slugUrl: 'saeb-2024-mapa-proficiencia-rede',
      categoria: 'gestaoEvidencias',
      autorNome: 'Marina Duarte',
      autorCargo: 'Diretoria Executiva',
      resumoExecutivo: 'Metodologia Acme para transformar resultados do Saeb em planos de ação por escola e por habilidade.',
      conteudoFormatado: ['Proficiência não é ranking — é diagnóstico.', 'Cada escola precisa de um plano diferenciado.'],
      tagsSeo: ['Saeb', 'Proficiência', 'Ideb'],
      tipoMidia: 'artigo',
      imagemCapaUrl: M.artigoSaeb,
      fotoAutorUrl: M.autorMarina,
      tempoLeituraMinutos: 10,
      publicado: true,
    },
    {
      titulo: 'Vídeo: Depoimento Rede Confessional Parceira — Inclusão e Equidade',
      slugUrl: 'video-depoimento-rede-confessional-parceira',
      categoria: 'neurodivergencia',
      autorNome: 'Ana Ribeiro',
      autorCargo: 'Consultora de Políticas Inclusivas',
      resumoExecutivo: 'Parceiros compartilham resultados da parceria Acme em neurodivergência e PDI digital.',
      conteudoFormatado: ['Depoimento gravado em evento institucional Acme 2024.'],
      tagsSeo: ['Inclusão', 'Vídeo', 'Parceiros'],
      tipoMidia: 'video',
      videoYoutubeId: 'dQw4w9WgXcQ',
      imagemCapaUrl: M.artigoVideo,
      fotoAutorUrl: M.autorAnaRibeiro,
      tempoLeituraMinutos: 5,
      publicado: true,
    },
    {
      titulo: 'Lei 14.133/2021: Adesão a Atas com Segurança Jurídica',
      slugUrl: 'lei-14133-adesao-atas-seguranca-juridica',
      categoria: 'politicasBncc',
      autorNome: 'Rafael Mendes',
      autorCargo: 'Auditor de Governança',
      resumoExecutivo: 'Checklist para gestores públicos aderirem a atas de registro de preços sem riscos de impugnação.',
      conteudoFormatado: ['A nova lei exige documentação robusta.', 'Pareceres jurídicos são essenciais.'],
      tagsSeo: ['Lei 14.133', 'Atas', 'Licitações'],
      tipoMidia: 'artigo',
      imagemCapaUrl: M.artigoLei,
      fotoAutorUrl: M.autorCarlos,
      tempoLeituraMinutos: 8,
      publicado: true,
    },
    {
      titulo: 'Entrevista: Ana Ribeiro sobre Tecnologia e Atendimento Inclusivo',
      slugUrl: 'entrevista-ana-ribeiro-tecnologia-inclusao-docente',
      categoria: 'neurodivergencia',
      autorNome: 'Ana Ribeiro',
      autorCargo: 'Consultora de Políticas Inclusivas',
      resumoExecutivo: 'Como formulários inteligentes reduzem 80% do tempo burocrático de relatórios de adaptação curricular.',
      conteudoFormatado: ['O professor precisa focar no vínculo humano.', 'Automação do PDI libera tempo pedagógico.'],
      tagsSeo: ['PDI', 'Tecnologia', 'Inclusão'],
      tipoMidia: 'entrevista',
      videoYoutubeId: 'dQw4w9WgXcQ',
      imagemCapaUrl: M.artigoPdi,
      fotoAutorUrl: M.autorAnaRibeiro,
      tempoLeituraMinutos: 6,
      publicado: true,
    },
    {
      titulo: 'Case Município Exemplo-MG: Diagnóstico Saeb em 100% das Escolas Municipais',
      slugUrl: 'case-municipio-exemplo-mg-diagnostico-saeb',
      categoria: 'gestaoEvidencias',
      autorNome: 'Dr. Roberto Magalhães',
      autorCargo: 'Superintendente de Gestão Educacional',
      resumoExecutivo: 'Prefeitura de Município Exemplo consolida parceria Acme com padronização avaliativa em toda a rede.',
      conteudoFormatado: ['100% das unidades com diagnóstico contínuo.', 'Evidências para prestação de contas ao Fundeb.'],
      tagsSeo: ['Case', 'Município Exemplo', 'Saeb'],
      tipoMidia: 'artigo',
      imagemCapaUrl: M.artigoCase,
      fotoAutorUrl: M.autorRoberto,
      tempoLeituraMinutos: 7,
      publicado: true,
    },
  ];

  for (const a of artigos) {
    await prisma.tabelaArtigoHub.create({ data: a });
  }

  await prisma.tabelaCarrosselDestaque.deleteMany();
  await prisma.tabelaCarrosselDestaque.createMany({
    data: [
      {
        tipoItem: 'noticia',
        tituloExibicao: 'Acme: há mais de 2 décadas transformando a educação pública',
        subtitulo: 'De intermediária a soluções proprietárias — BNCC, Saeb e equidade',
        imagemUrl: M.heroInstitucional,
        ordem: 1,
        ativo: true,
      },
      {
        tipoItem: 'video',
        tituloExibicao: 'Depoimento — Rede Confessional Parceira',
        subtitulo: 'Parceria em inclusão, neurodivergência e equidade escolar',
        imagemUrl: M.heroInclusao,
        linkUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ordem: 2,
        ativo: true,
      },
      {
        tipoItem: 'artigo',
        tituloExibicao: 'ECA Digital e LGPD na gestão escolar',
        subtitulo: 'Conformidade e proteção de dados de menores',
        imagemUrl: M.heroCompliance,
        ordem: 3,
        ativo: true,
      },
      {
        tipoItem: 'noticia',
        tituloExibicao: 'Case Município Exemplo-MG: Saeb padronizado em toda a rede',
        subtitulo: 'Educação 360° no Noroeste de Minas Gerais',
        imagemUrl: M.heroCaseMunicipioExemplo,
        ordem: 4,
        ativo: true,
      },
      {
        tipoItem: 'video',
        tituloExibicao: 'Módulo Aura — Saúde mental escolar',
        subtitulo: 'IA ética para acolhimento socioemocional',
        imagemUrl: M.heroEducacao,
        linkUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ordem: 5,
        ativo: true,
      },
    ],
  });

  const docs = [
    { codigo: 'ARP-ACM-2024/09', titulo: 'Ata de Registro de Preços nº 09/2024 — Educação 360°', cat: 'ataPreco' },
    { codigo: 'TR-PADRAO-14133', titulo: 'Minuta Termo de Referência Lei 14.133/2021', cat: 'termoReferencia' },
    { codigo: 'PAR-JUR-2024/11', titulo: 'Parecer Jurídico — Adesão a Atas', cat: 'parecerJuridico' },
  ];

  for (const d of docs) {
    const relPath = `documentos/${d.codigo.replace(/\//g, '-')}.pdf`;
    const absPath = path.join(storagePath, relPath);
    await criarPdfPlaceholder(absPath, d.titulo);
    await prisma.tabelaDocumentoRestrito.upsert({
      where: { codigoDocumento: d.codigo },
      create: {
        codigoDocumento: d.codigo,
        titulo: d.titulo,
        categoriaDocumento: d.cat,
        caminhoArquivoArmazenado: relPath,
        codigoContratoAta: 'ARP-ACM-2024/09',
        perfisPermitidos: ['gestorPublico', 'auditoriaControle'],
      },
      update: {},
    });
  }

  const usrMunicipioExemplo = usuariosCriados['gestor.educacao@municipio-exemplo.mg.gov.br'];
  await prisma.tabelaNotificacaoPainel.deleteMany();
  await prisma.tabelaNotificacaoPainel.createMany({
    data: [
      { idUsuarioDestino: usrMunicipioExemplo, titulo: 'Aditivo de Vigência de Ata', mensagem: 'ARP-ACM-2024/09 prorrogada por 12 meses.', categoriaAlerta: 'ataPublica', nivelUrgencia: 'alta', codigoProtocolo: 'PROT-ATA-9921' },
      { idUsuarioDestino: usrMunicipioExemplo, titulo: 'Relatório Saeb Disponível', mensagem: 'Dados do 3º trimestre compilados.', categoriaAlerta: 'indicadorSaeb', nivelUrgencia: 'media', codigoProtocolo: 'PROT-SAEB-8840', foiLida: false },
    ],
  });

  await prisma.tabelaLinkDirecionado.deleteMany();
  await prisma.tabelaLinkDirecionado.create({
    data: {
      nomeClienteAlvo: 'Prefeitura de Município Parceiro - MG',
      tipoOrgao: 'Secretaria Municipal de Educação',
      verticalEscolhida: 'educacao360',
      finalidadeAcesso: 'adesaoAta',
      codigoToken: 'sch-educ-demo01',
      urlCompleta: `${process.env.FRONTEND_URL || 'http://localhost:4173'}/acesso/sch-educ-demo01`,
      contatoResponsavel: 'Marina Duarte',
      statusAcesso: 'ativo',
    },
  });

  await prisma.tabelaMidiaSocialCache.deleteMany();
  await prisma.tabelaMidiaSocialCache.createMany({
    data: [
      { plataforma: 'instagram', idExterno: 'post1', payloadJson: { id: 'post1', caption: 'Mais de 2 décadas de Acme Educação — transformando a educação pública', mediaUrl: M.ig1, permalink: 'https://instagram.com/' } },
      { plataforma: 'instagram', idExterno: 'post2', payloadJson: { id: 'post2', caption: 'Educação 360°: diagnóstico contínuo e evidências', mediaUrl: M.ig2, permalink: 'https://instagram.com/' } },
      { plataforma: 'instagram', idExterno: 'post3', payloadJson: { id: 'post3', caption: 'Inclusão e neurodivergência — PDI com validade técnica', mediaUrl: M.ig3, permalink: 'https://instagram.com/' } },
      { plataforma: 'instagram', idExterno: 'post4', payloadJson: { id: 'post4', caption: 'Módulo Aura: IA ética para saúde mental escolar', mediaUrl: M.ig4, permalink: 'https://instagram.com/' } },
      { plataforma: 'instagram', idExterno: 'post5', payloadJson: { id: 'post5', caption: 'Case Município Exemplo-MG: 100% das escolas com Saeb padronizado', mediaUrl: M.ig5, permalink: 'https://instagram.com/' } },
      { plataforma: 'instagram', idExterno: 'post6', payloadJson: { id: 'post6', caption: 'Compliance Lei 14.133 — atas com segurança jurídica', mediaUrl: M.ig6, permalink: 'https://instagram.com/' } },
    ],
  });

  console.log('Seed concluído!');
  if (!isProd) {
    console.log(`Super admin (dev): ${superEmail} / ${process.env.SUPERADMIN_DEV_PASSWORD || '1234567890'}`);
    console.log('Demo gestor: gestor.educacao@municipio-exemplo.mg.gov.br / demo2024');
    console.log('Demo equipe: admin@acme-educacao.example / demo2024');
  } else {
    console.log(`Super admin (prod): ${superEmail} — defina a senha em /configurar-acesso`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

