/**
 * Teste de rotação de refresh token (roda contra o SQLite local).
 * node --import tsx scripts/test-refresh-rotation.ts
 */
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import {
  criarParTokens,
  persistirRefreshToken,
  rotacionarRefreshToken,
} from '../src/lib/refreshSession.js';

const prisma = new PrismaClient();

async function main() {
  const usuario = await prisma.tabelaUsuario.findFirst({
    where: { perfilAcesso: { in: ['administrador', 'equipeInterna'] }, estaAtivo: true, senhaPendenteDefinicao: false },
  });
  if (!usuario) throw new Error('Nenhum usuário interno ativo para teste');

  const payload = {
    idUsuario: usuario.idUsuario,
    emailInstitucional: usuario.emailInstitucional,
    perfilAcesso: usuario.perfilAcesso,
  };

  const primeiro = criarParTokens(payload);
  await persistirRefreshToken({
    jti: primeiro.jti,
    familiaId: primeiro.familiaId,
    refreshToken: primeiro.refreshToken,
    idUsuario: usuario.idUsuario,
  });

  const rot1 = await rotacionarRefreshToken(primeiro.refreshToken);
  if (!rot1) throw new Error('Falha na 1ª rotação');
  console.log('PASS: 1ª rotação emitiu novo refresh');

  const reuso = await rotacionarRefreshToken(primeiro.refreshToken);
  if (reuso) throw new Error('Reuso do token antigo deveria falhar');
  console.log('PASS: reuso do token antigo bloqueado (família revogada)');

  const rot2 = await rotacionarRefreshToken(rot1.refreshToken);
  if (rot2) throw new Error('Após reuso, família deveria estar morta');
  console.log('PASS: família invalidada após tentativa de reuso');

  // Nova família limpa
  const segundo = criarParTokens(payload);
  await persistirRefreshToken({
    jti: segundo.jti,
    familiaId: segundo.familiaId,
    refreshToken: segundo.refreshToken,
    idUsuario: usuario.idUsuario,
  });
  const rotOk = await rotacionarRefreshToken(segundo.refreshToken);
  if (!rotOk?.accessToken) throw new Error('Nova família deveria rotacionar');
  console.log('PASS: nova família rotaciona normalmente');

  console.log('\nRotação de refresh token: OK\n');
}

main()
  .catch((e) => {
    console.error('FAIL:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
