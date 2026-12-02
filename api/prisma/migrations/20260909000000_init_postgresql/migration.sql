-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "tabelaUsuarios" (
    "idUsuario" TEXT NOT NULL,
    "nomeCompleto" TEXT NOT NULL,
    "emailInstitucional" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "senhaPendenteDefinicao" BOOLEAN NOT NULL DEFAULT false,
    "orgaoVinculado" TEXT NOT NULL,
    "cargoFuncao" TEXT NOT NULL,
    "perfilAcesso" TEXT NOT NULL,
    "codigoContratoAta" TEXT,
    "estaAtivo" BOOLEAN NOT NULL DEFAULT true,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimoAcessoTimestamp" TIMESTAMP(3),

    CONSTRAINT "tabelaUsuarios_pkey" PRIMARY KEY ("idUsuario")
);

-- CreateTable
CREATE TABLE "tabelaRefreshTokens" (
    "idToken" TEXT NOT NULL,
    "jti" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "idUsuario" TEXT NOT NULL,
    "familiaId" TEXT NOT NULL,
    "dataExpiracao" TIMESTAMP(3) NOT NULL,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataRevogacao" TIMESTAMP(3),
    "substituidoPorJti" TEXT,
    "userAgent" TEXT,
    "ipOrigem" TEXT,

    CONSTRAINT "tabelaRefreshTokens_pkey" PRIMARY KEY ("idToken")
);

-- CreateTable
CREATE TABLE "tabelaClientes" (
    "idCliente" TEXT NOT NULL,
    "nomeCliente" TEXT NOT NULL,
    "tipoEntidade" TEXT NOT NULL,
    "localizacao" TEXT,
    "uf" TEXT,
    "logoUrl" TEXT,
    "publicavel" BOOLEAN NOT NULL DEFAULT false,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaClientes_pkey" PRIMARY KEY ("idCliente")
);

-- CreateTable
CREATE TABLE "tabelaParceiros" (
    "idParceiro" TEXT NOT NULL,
    "nomeParceiro" TEXT NOT NULL,
    "descricaoCurta" TEXT,
    "logoUrl" TEXT,
    "siteUrl" TEXT,
    "ordemExibicao" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaParceiros_pkey" PRIMARY KEY ("idParceiro")
);

-- CreateTable
CREATE TABLE "tabelaCasesSucesso" (
    "idCaso" TEXT NOT NULL,
    "idCliente" TEXT,
    "clienteNome" TEXT NOT NULL,
    "tipoEntidade" TEXT NOT NULL,
    "localizacao" TEXT,
    "anoInicio" TEXT,
    "escopoGeral" TEXT NOT NULL,
    "destaqueMetrico" TEXT,
    "descricaoContida" TEXT,
    "modalidadeContratacao" TEXT,
    "statusAta" TEXT,
    "imagemCapaUrl" TEXT,
    "publicavel" BOOLEAN NOT NULL DEFAULT false,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaCasesSucesso_pkey" PRIMARY KEY ("idCaso")
);

-- CreateTable
CREATE TABLE "tabelaPrioridadesEducacao" (
    "idPrioridade" TEXT NOT NULL,
    "numeroOrdem" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "subtitulo" TEXT,
    "desafioGestaoPublica" TEXT,
    "solucaoProposta" TEXT,
    "indicadoresImpacto" JSONB,
    "normaLegalReferencia" TEXT,
    "tagDestaque" TEXT,
    "iconeNome" TEXT,
    "imagemIlustrativaUrl" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tabelaPrioridadesEducacao_pkey" PRIMARY KEY ("idPrioridade")
);

-- CreateTable
CREATE TABLE "tabelaArtigosHub" (
    "idArtigo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "slugUrl" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "tempoLeituraMinutos" INTEGER NOT NULL DEFAULT 5,
    "dataPublicacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "autorNome" TEXT NOT NULL,
    "autorCargo" TEXT,
    "resumoExecutivo" TEXT NOT NULL,
    "conteudoFormatado" JSONB,
    "destaqueCitacao" TEXT,
    "tagsSeo" JSONB,
    "tipoMidia" TEXT NOT NULL DEFAULT 'artigo',
    "imagemCapaUrl" TEXT,
    "fotoAutorUrl" TEXT,
    "videoYoutubeId" TEXT,
    "totalLeituras" INTEGER NOT NULL DEFAULT 0,
    "publicado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "tabelaArtigosHub_pkey" PRIMARY KEY ("idArtigo")
);

-- CreateTable
CREATE TABLE "tabelaCarrosselDestaques" (
    "idDestaque" TEXT NOT NULL,
    "tipoItem" TEXT NOT NULL,
    "idReferencia" TEXT,
    "tituloExibicao" TEXT NOT NULL,
    "subtitulo" TEXT,
    "imagemUrl" TEXT,
    "linkUrl" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "dataInicio" TIMESTAMP(3),
    "dataFim" TIMESTAMP(3),

    CONSTRAINT "tabelaCarrosselDestaques_pkey" PRIMARY KEY ("idDestaque")
);

-- CreateTable
CREATE TABLE "tabelaLinksDirecionados" (
    "idLink" TEXT NOT NULL,
    "idCliente" TEXT,
    "nomeClienteAlvo" TEXT NOT NULL,
    "tipoOrgao" TEXT,
    "verticalEscolhida" TEXT NOT NULL,
    "finalidadeAcesso" TEXT NOT NULL,
    "codigoToken" TEXT NOT NULL,
    "urlCompleta" TEXT NOT NULL,
    "metaTagRobots" TEXT NOT NULL DEFAULT 'noindex,nofollow',
    "contatoResponsavel" TEXT,
    "statusAcesso" TEXT NOT NULL DEFAULT 'ativo',
    "visualizacoesRegistradas" INTEGER NOT NULL DEFAULT 0,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataExpiracao" TIMESTAMP(3),

    CONSTRAINT "tabelaLinksDirecionados_pkey" PRIMARY KEY ("idLink")
);

-- CreateTable
CREATE TABLE "tabelaLinkVisualizacoes" (
    "idVisualizacao" TEXT NOT NULL,
    "idLink" TEXT NOT NULL,
    "ipOrigem" TEXT,
    "userAgent" TEXT,
    "dataVisualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaLinkVisualizacoes_pkey" PRIMARY KEY ("idVisualizacao")
);

-- CreateTable
CREATE TABLE "tabelaDocumentosRestritos" (
    "idDocumento" TEXT NOT NULL,
    "codigoDocumento" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "categoriaDocumento" TEXT NOT NULL,
    "orgaoEmissor" TEXT,
    "numeroProcesso" TEXT,
    "dataEmissao" TIMESTAMP(3),
    "tamanhoArquivoMb" DOUBLE PRECISION,
    "formatoExtensao" TEXT NOT NULL DEFAULT 'pdf',
    "statusVigencia" TEXT NOT NULL DEFAULT 'vigente',
    "nivelSigilo" TEXT NOT NULL DEFAULT 'reservado',
    "caminhoArquivoArmazenado" TEXT NOT NULL,
    "hashIntegridadeSha256" TEXT,
    "perfisPermitidos" JSONB,
    "codigoContratoAta" TEXT,
    "dataUpload" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaDocumentosRestritos_pkey" PRIMARY KEY ("idDocumento")
);

-- CreateTable
CREATE TABLE "tabelaNotificacoesPainel" (
    "idNotificacao" TEXT NOT NULL,
    "idUsuarioDestino" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "categoriaAlerta" TEXT NOT NULL,
    "nivelUrgencia" TEXT NOT NULL,
    "codigoProtocolo" TEXT NOT NULL,
    "foiLida" BOOLEAN NOT NULL DEFAULT false,
    "horarioRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaNotificacoesPainel_pkey" PRIMARY KEY ("idNotificacao")
);

-- CreateTable
CREATE TABLE "tabelaLeadsCaptacao" (
    "idLead" TEXT NOT NULL,
    "nomeCompleto" TEXT,
    "emailContato" TEXT NOT NULL,
    "telefone" TEXT,
    "orgaoInteresse" TEXT,
    "origemCaptacao" TEXT NOT NULL,
    "consentimentoLgpd" BOOLEAN NOT NULL DEFAULT false,
    "dataCaptacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "foiContactado" BOOLEAN NOT NULL DEFAULT false,
    "observacoesInternas" TEXT,

    CONSTRAINT "tabelaLeadsCaptacao_pkey" PRIMARY KEY ("idLead")
);

-- CreateTable
CREATE TABLE "tabelaNewsletterInscritos" (
    "idInscrito" TEXT NOT NULL,
    "emailInscrito" TEXT NOT NULL,
    "nomeOpcional" TEXT,
    "perfilSegmento" TEXT,
    "tokenDescadastro" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "dataInscricao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaNewsletterInscritos_pkey" PRIMARY KEY ("idInscrito")
);

-- CreateTable
CREATE TABLE "tabelaNewsletterCampanhas" (
    "idCampanha" TEXT NOT NULL,
    "tituloInterno" TEXT NOT NULL,
    "assuntoEmail" TEXT NOT NULL,
    "corpoHtml" TEXT NOT NULL,
    "segmentoPerfil" TEXT,
    "statusCampanha" TEXT NOT NULL DEFAULT 'rascunho',
    "dataAgendamento" TIMESTAMP(3),
    "totalEnviados" INTEGER NOT NULL DEFAULT 0,
    "totalAbertos" INTEGER NOT NULL DEFAULT 0,
    "idUsuarioCriador" TEXT,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaNewsletterCampanhas_pkey" PRIMARY KEY ("idCampanha")
);

-- CreateTable
CREATE TABLE "tabelaContatosInstitucionais" (
    "idContato" TEXT NOT NULL,
    "idUsuario" TEXT,
    "nomeRemetente" TEXT NOT NULL,
    "emailRemetente" TEXT NOT NULL,
    "assunto" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "dataEnvio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statusAtendimento" TEXT NOT NULL DEFAULT 'novo',

    CONSTRAINT "tabelaContatosInstitucionais_pkey" PRIMARY KEY ("idContato")
);

-- CreateTable
CREATE TABLE "tabelaEnviosDocumento" (
    "idEnvio" TEXT NOT NULL,
    "tipoDocumento" TEXT NOT NULL,
    "emailDestino" TEXT NOT NULL,
    "caminhoPdfGerado" TEXT,
    "parametrosPersonalizacao" JSONB,
    "dataEnvio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sucessoEnvio" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "tabelaEnviosDocumento_pkey" PRIMARY KEY ("idEnvio")
);

-- CreateTable
CREATE TABLE "tabelaChamadosSuporte" (
    "idChamado" TEXT NOT NULL,
    "idUsuario" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "statusChamado" TEXT NOT NULL DEFAULT 'aberto',
    "prioridade" TEXT NOT NULL DEFAULT 'media',
    "protocoloAtendimento" TEXT NOT NULL,
    "dataAbertura" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataFechamento" TIMESTAMP(3),

    CONSTRAINT "tabelaChamadosSuporte_pkey" PRIMARY KEY ("idChamado")
);

-- CreateTable
CREATE TABLE "tabelaMidiaSocialCache" (
    "idCache" TEXT NOT NULL,
    "plataforma" TEXT NOT NULL,
    "idExterno" TEXT NOT NULL,
    "payloadJson" JSONB NOT NULL,
    "dataAtualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tabelaMidiaSocialCache_pkey" PRIMARY KEY ("idCache")
);

-- CreateIndex
CREATE UNIQUE INDEX "tabelaUsuarios_emailInstitucional_key" ON "tabelaUsuarios"("emailInstitucional");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaRefreshTokens_jti_key" ON "tabelaRefreshTokens"("jti");

-- CreateIndex
CREATE INDEX "tabelaRefreshTokens_idUsuario_idx" ON "tabelaRefreshTokens"("idUsuario");

-- CreateIndex
CREATE INDEX "tabelaRefreshTokens_familiaId_idx" ON "tabelaRefreshTokens"("familiaId");

-- CreateIndex
CREATE INDEX "tabelaRefreshTokens_tokenHash_idx" ON "tabelaRefreshTokens"("tokenHash");

-- CreateIndex
CREATE INDEX "tabelaPrioridadesEducacao_numeroOrdem_idx" ON "tabelaPrioridadesEducacao"("numeroOrdem");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaArtigosHub_slugUrl_key" ON "tabelaArtigosHub"("slugUrl");

-- CreateIndex
CREATE INDEX "tabelaArtigosHub_publicado_dataPublicacao_idx" ON "tabelaArtigosHub"("publicado", "dataPublicacao");

-- CreateIndex
CREATE INDEX "tabelaArtigosHub_categoria_idx" ON "tabelaArtigosHub"("categoria");

-- CreateIndex
CREATE INDEX "tabelaCarrosselDestaques_ativo_ordem_idx" ON "tabelaCarrosselDestaques"("ativo", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaLinksDirecionados_codigoToken_key" ON "tabelaLinksDirecionados"("codigoToken");

-- CreateIndex
CREATE INDEX "tabelaLinkVisualizacoes_idLink_idx" ON "tabelaLinkVisualizacoes"("idLink");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaDocumentosRestritos_codigoDocumento_key" ON "tabelaDocumentosRestritos"("codigoDocumento");

-- CreateIndex
CREATE INDEX "tabelaDocumentosRestritos_codigoContratoAta_idx" ON "tabelaDocumentosRestritos"("codigoContratoAta");

-- CreateIndex
CREATE INDEX "tabelaNotificacoesPainel_idUsuarioDestino_foiLida_idx" ON "tabelaNotificacoesPainel"("idUsuarioDestino", "foiLida");

-- CreateIndex
CREATE INDEX "tabelaLeadsCaptacao_emailContato_idx" ON "tabelaLeadsCaptacao"("emailContato");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaNewsletterInscritos_emailInscrito_key" ON "tabelaNewsletterInscritos"("emailInscrito");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaNewsletterInscritos_tokenDescadastro_key" ON "tabelaNewsletterInscritos"("tokenDescadastro");

-- CreateIndex
CREATE INDEX "tabelaNewsletterCampanhas_statusCampanha_dataAgendamento_idx" ON "tabelaNewsletterCampanhas"("statusCampanha", "dataAgendamento");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaChamadosSuporte_protocoloAtendimento_key" ON "tabelaChamadosSuporte"("protocoloAtendimento");

-- CreateIndex
CREATE INDEX "tabelaChamadosSuporte_idUsuario_idx" ON "tabelaChamadosSuporte"("idUsuario");

-- CreateIndex
CREATE INDEX "tabelaChamadosSuporte_statusChamado_idx" ON "tabelaChamadosSuporte"("statusChamado");

-- CreateIndex
CREATE UNIQUE INDEX "tabelaMidiaSocialCache_plataforma_idExterno_key" ON "tabelaMidiaSocialCache"("plataforma", "idExterno");

-- AddForeignKey
ALTER TABLE "tabelaRefreshTokens" ADD CONSTRAINT "tabelaRefreshTokens_idUsuario_fkey" FOREIGN KEY ("idUsuario") REFERENCES "tabelaUsuarios"("idUsuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tabelaCasesSucesso" ADD CONSTRAINT "tabelaCasesSucesso_idCliente_fkey" FOREIGN KEY ("idCliente") REFERENCES "tabelaClientes"("idCliente") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tabelaLinksDirecionados" ADD CONSTRAINT "tabelaLinksDirecionados_idCliente_fkey" FOREIGN KEY ("idCliente") REFERENCES "tabelaClientes"("idCliente") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tabelaLinkVisualizacoes" ADD CONSTRAINT "tabelaLinkVisualizacoes_idLink_fkey" FOREIGN KEY ("idLink") REFERENCES "tabelaLinksDirecionados"("idLink") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tabelaNotificacoesPainel" ADD CONSTRAINT "tabelaNotificacoesPainel_idUsuarioDestino_fkey" FOREIGN KEY ("idUsuarioDestino") REFERENCES "tabelaUsuarios"("idUsuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tabelaNewsletterCampanhas" ADD CONSTRAINT "tabelaNewsletterCampanhas_idUsuarioCriador_fkey" FOREIGN KEY ("idUsuarioCriador") REFERENCES "tabelaUsuarios"("idUsuario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tabelaContatosInstitucionais" ADD CONSTRAINT "tabelaContatosInstitucionais_idUsuario_fkey" FOREIGN KEY ("idUsuario") REFERENCES "tabelaUsuarios"("idUsuario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tabelaChamadosSuporte" ADD CONSTRAINT "tabelaChamadosSuporte_idUsuario_fkey" FOREIGN KEY ("idUsuario") REFERENCES "tabelaUsuarios"("idUsuario") ON DELETE CASCADE ON UPDATE CASCADE;

