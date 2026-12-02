/**
 * Smoke de segurança — rode com a API no ar:
 *   node scripts/security-check.mjs
 */
const API = process.env.API_URL || 'http://127.0.0.1:5000/api/v1';

const resultados = [];

async function checar(nome, fn) {
  try {
    const ok = await fn();
    resultados.push({ nome, ok, detalhe: ok === true ? 'OK' : String(ok) });
  } catch (e) {
    resultados.push({ nome, ok: false, detalhe: e instanceof Error ? e.message : String(e) });
  }
}

async function json(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  return { res, body };
}

await checar('Health responde', async () => {
  const { res, body } = await json('/health');
  return res.ok && body.status === 'ok';
});

await checar('Admin bloqueado sem auth (401)', async () => {
  const { res } = await json('/admin/dashboard');
  return res.status === 401;
});

await checar('Restrito bloqueado sem auth (401)', async () => {
  const { res } = await json('/restrito/documentos');
  return res.status === 401;
});

await checar('Login com senha curta rejeitado (422)', async () => {
  const { res } = await json('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ emailInstitucional: 'a@b.com', senha: '123' }),
  });
  return res.status === 422;
});

await checar('Login inválido não vaza detalhes (401)', async () => {
  const { res, body } = await json('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ emailInstitucional: 'naoexiste@acme-educacao.example', senha: 'senhaerrada1' }),
  });
  return res.status === 401 && body.message === 'Credenciais inválidas' && !body.error;
});

await checar('Setup senha exige token (403/503)', async () => {
  const { res } = await json('/auth/definir-senha-inicial', {
    method: 'POST',
    body: JSON.stringify({
      emailInstitucional: 'superadmin@acme-educacao.example',
      novaSenha: 'senha-forte-123',
      tokenSetup: 'token-incorreto-xyz',
    }),
  });
  return res.status === 403 || res.status === 503;
});

await checar('Artigos públicos paginados com limite', async () => {
  const { res, body } = await json('/conteudo/artigos?page=1&perPage=9999');
  return res.ok && Array.isArray(body.data) && body.meta?.perPage <= 50;
});

await checar('Lead sem LGPD rejeitado', async () => {
  const { res } = await json('/leads', {
    method: 'POST',
    body: JSON.stringify({
      emailContato: 'teste@example.com',
      consentimentoLgpd: false,
    }),
  });
  return res.status === 422;
});

await checar('Headers de segurança (helmet)', async () => {
  const { res } = await json('/health');
  const xpto = res.headers.get('x-powered-by');
  return !xpto;
});

await checar('Refresh sem cookie rejeitado (401)', async () => {
  const { res } = await json('/auth/refresh', { method: 'POST' });
  return res.status === 401;
});

await checar('Refresh com token inválido rejeitado (401)', async () => {
  const { res } = await json('/auth/refresh', {
    method: 'POST',
    headers: { Cookie: 'refreshToken=token-invalido-xyz' },
  });
  return res.status === 401;
});

console.log('\n=== Relatório de segurança Acme ===\n');
let falhas = 0;
for (const r of resultados) {
  const marca = r.ok === true ? 'PASS' : 'FAIL';
  if (r.ok !== true) falhas += 1;
  console.log(`[${marca}] ${r.nome}${r.ok === true ? '' : ` — ${r.detalhe}`}`);
}
console.log(`\nTotal: ${resultados.length - falhas}/${resultados.length} ok\n`);
process.exit(falhas ? 1 : 0);
