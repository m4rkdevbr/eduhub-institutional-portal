import assert from 'node:assert/strict';
import {
  destinoPosLoginInterno,
  isPerfilInterno,
  normalizarPerfilInterno,
  temPermissao,
} from '../src/lib/permissoes.js';

assert.equal(normalizarPerfilInterno('equipeInterna'), 'administrador');
assert.equal(isPerfilInterno('marketing'), true);
assert.equal(isPerfilInterno('gestorPublico'), false);

assert.equal(temPermissao('administrador', 'usuarios.gerenciar'), true);
assert.equal(temPermissao('gerente', 'usuarios.gerenciar'), false);
assert.equal(temPermissao('gerente', 'cms.escrever'), true);
assert.equal(temPermissao('marketing', 'links.gerenciar'), true);
assert.equal(temPermissao('marketing', 'documentos.gerenciar'), false);
assert.equal(temPermissao('suporte', 'cms.ver'), false);
assert.equal(temPermissao('suporte', 'documentos.gerenciar'), true);
assert.equal(temPermissao('somenteLeitura', 'cms.ver'), true);
assert.equal(temPermissao('somenteLeitura', 'cms.escrever'), false);
assert.equal(temPermissao('equipeInterna', 'usuarios.gerenciar'), true);

assert.equal(destinoPosLoginInterno('suporte'), '/admin');
assert.equal(destinoPosLoginInterno('somenteLeitura', 'cms'), '/cms');

console.log('OK — matriz RBAC validada');
