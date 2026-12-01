#!/usr/bin/env node
/**
 * Teste de fumaça do fluxo completo, contra os containers rodando.
 *
 * Uso:
 *   node scripts/smoke-test.mjs [URL_BASE] [EMAIL] [SENHA]
 *   node scripts/smoke-test.mjs http://localhost:8080 casal@exemplo.com troque-esta-senha
 *
 * Sem argumentos, lê WEB_PORT, COUPLE_EMAIL e COUPLE_PASSWORD do .env da raiz.
 * Cria registros de teste (um aviso de Pix, uma confirmação e um recado) e os remove no final
 * quando possível (recado). O aviso de Pix fica como "cancelado".
 */
import { existsSync, readFileSync } from 'node:fs';

function readEnv() {
  const path = new URL('../.env', import.meta.url);
  if (!existsSync(path)) return {};
  return Object.fromEntries(
    readFileSync(path, 'utf8')
      .split('\n')
      .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
      .map((line) => {
        const index = line.indexOf('=');
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
      }),
  );
}

const env = readEnv();
const BASE = process.argv[2] ?? `http://localhost:${env.WEB_PORT ?? 8080}`;
const EMAIL = process.argv[3] ?? env.COUPLE_EMAIL;
const PASSWORD = process.argv[4] ?? env.COUPLE_PASSWORD;

let failures = 0;
function check(name, condition, extra = '') {
  console.log(`${condition ? '✔' : '✘'} ${name}${extra ? ` — ${extra}` : ''}`);
  if (!condition) failures += 1;
}

async function call(method, path, { body, token } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const type = response.headers.get('content-type') ?? '';
  const data = type.includes('json') ? await response.json() : await response.text();
  return { status: response.status, data, type };
}

console.log(`Testando ${BASE}\n`);

// 1. Site público
const home = await call('GET', '/');
check('Site abre (HTML do React)', home.status === 200 && String(home.data).includes('<div id="root">'));
const spaRoute = await call('GET', '/painel/login');
check('Rotas do React funcionam ao recarregar', spaRoute.status === 200 && String(spaRoute.data).includes('id="root"'));
const cover = await call('GET', '/media/capa.svg');
check('Fotos do casal são servidas em /media', cover.status === 200);

const health = await call('GET', '/api/health');
check('API e banco no ar', health.status === 200 && health.data.database === 'ok');

const config = await call('GET', '/api/config');
check('Configuração do casal carregada', config.status === 200 && Boolean(config.data.casal?.pessoa1));
check('Configuração pública não expõe lista inicial', config.data.presentes?.listaInicial === undefined);

// 2. Lista de presentes e Pix
const gifts = await call('GET', '/api/gifts');
check('Lista de presentes', gifts.status === 200 && gifts.data.length > 0, `${gifts.data.length} presentes`);
check('Lista pública sem totais nem contribuintes', gifts.data.every((g) => !('active' in g) && !('contributions' in g)));
const gift = gifts.data[0];

const charge = await call('POST', '/api/pix/charges', { body: { giftId: gift.id } });
check('QR Pix gerado para presente', charge.status === 201 && charge.data.qrCode?.startsWith('data:image/png;base64,'));
check('Valor do QR vem do banco', charge.data.amount === gift.price, `R$ ${charge.data.amount}`);
check('Payload Pix com valor embutido', charge.data.payload?.includes(`54${String(gift.price.toFixed(2).length).padStart(2, '0')}${gift.price.toFixed(2)}`));

const freeCharge = await call('POST', '/api/pix/charges', { body: { amount: 123.45 } });
check('QR Pix de valor livre', freeCharge.status === 201 && freeCharge.data.amount === 123.45);

const tooLow = await call('POST', '/api/pix/charges', { body: { amount: 1 } });
check('Valor livre abaixo do mínimo é recusado', tooLow.status === 400);

const contribution = await call('POST', '/api/contributions', {
  body: { giftId: gift.id, guestName: 'Convidado Teste', message: 'Teste automático', txid: charge.data.txid },
});
check('Aviso "Já fiz o Pix" registrado', contribution.status === 201 && contribution.data.status === 'pending');
check('Resposta pública não traz totais', Object.keys(contribution.data).sort().join() === 'id,status');

// 3. RSVP e recado
const rsvp = await call('POST', '/api/rsvps', {
  body: { name: 'Convidado Teste', attending: true, adults: 2, children: 1, dietary: 'Vegetariano' },
});
check('Confirmação de presença', [200, 201].includes(rsvp.status));
const message = await call('POST', '/api/messages', { body: { author: 'Convidado Teste', body: 'Recado de teste automático' } });
check('Recado enviado', message.status === 201);

// 4. Privacidade: área restrita sem token
for (const path of ['/api/admin/dashboard', '/api/admin/contributions', '/api/admin/messages', '/api/admin/rsvps']) {
  const blocked = await call('GET', path);
  check(`Sem login, ${path} é bloqueado`, blocked.status === 401);
}
const fakeToken = await call('GET', '/api/admin/dashboard', { token: 'token.falso.invalido' });
check('Token inválido é recusado', fakeToken.status === 401);

// 5. Login do casal
const wrong = await call('POST', '/api/auth/login', { body: { email: EMAIL, password: 'senha-errada-123' } });
check('Senha errada é recusada', wrong.status === 401);
const login = await call('POST', '/api/auth/login', { body: { email: EMAIL, password: PASSWORD } });
check('Login do casal', login.status === 200 && Boolean(login.data.token));
const token = login.data.token;

// 6. Painel
const dashboard = await call('GET', '/api/admin/dashboard', { token });
check('Painel: resumo', dashboard.status === 200 && dashboard.data.gifts.pendingAmount >= gift.price);
const list = await call('GET', '/api/admin/contributions?status=pending', { token });
const mine = list.data.find((c) => c.id === contribution.data.id);
check('Painel: presente escolhido aparece com nome e recado', mine?.guestName === 'Convidado Teste' && mine?.guestMessage === 'Teste automático');

const confirmed = await call('PATCH', `/api/admin/contributions/${contribution.data.id}`, { token, body: { status: 'confirmed' } });
check('Painel: confirmar Pix', confirmed.status === 200 && confirmed.data.status === 'confirmed');
const after = await call('GET', '/api/admin/dashboard', { token });
check('Painel: valor confirmado somado', after.data.gifts.confirmedAmount >= gift.price);

const messages = await call('GET', '/api/admin/messages', { token });
const myMessage = messages.data.find((m) => m.id === message.data.id);
check('Painel: recado visível só para o casal', Boolean(myMessage));

const csv = await call('GET', '/api/admin/rsvps/export', { token });
check('Painel: exportação CSV', csv.status === 200 && csv.type.includes('text/csv') && String(csv.data).includes('Convidado Teste'));

const docs = await call('GET', '/api/docs/openapi.json');
check('Swagger (OpenAPI) disponível', docs.status === 200 && docs.data.openapi?.startsWith('3.'));

// Limpeza
await call('PATCH', `/api/admin/contributions/${contribution.data.id}`, { token, body: { status: 'cancelled' } });
await call('DELETE', `/api/admin/messages/${message.data.id}`, { token });

console.log(failures ? `\n${failures} verificação(ões) falharam.` : '\nTudo certo.');
process.exit(failures ? 1 : 0);
