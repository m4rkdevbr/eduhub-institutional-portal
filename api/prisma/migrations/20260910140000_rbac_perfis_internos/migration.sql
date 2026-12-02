-- Migra perfis legados equipeInterna → administrador e garante superadmin.
UPDATE "tabelaUsuarios"
SET "perfilAcesso" = 'administrador'
WHERE "perfilAcesso" = 'equipeInterna';

UPDATE "tabelaUsuarios"
SET
  "perfilAcesso" = 'administrador',
  "estaAtivo" = true,
  "cargoFuncao" = COALESCE(NULLIF(TRIM("cargoFuncao"), ''), 'Administrador')
WHERE lower("emailInstitucional") = 'superadmin@acme-educacao.example';
