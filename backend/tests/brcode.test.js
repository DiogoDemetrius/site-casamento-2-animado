import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPixPayload, crc16, sanitize } from '../src/utils/brcode.js';

test('crc16 confere com o exemplo do manual do BR Code', () => {
  const body =
    '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000' +
    '5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304';
  assert.equal(crc16(body), '1D3D');
});

test('payload inclui valor com duas casas e termina com CRC válido', () => {
  const payload = buildPixPayload({ key: 'casal@exemplo.com', name: 'Ana Souza', city: 'Brasília', amount: 350, txid: 'CASTESTE' });
  assert.match(payload, /540635\d\.00/);
  assert.ok(payload.includes('5406350.00'));
  assert.ok(payload.includes('6008Brasilia'));
  const withoutCrc = payload.slice(0, -4);
  assert.equal(payload.slice(-4), crc16(withoutCrc));
});

test('sem valor, o campo 54 não aparece', () => {
  const payload = buildPixPayload({ key: 'chave', name: 'Nome', city: 'Cidade', amount: 0 });
  assert.ok(!payload.includes('5406'));
});

test('sanitize remove acentos e limita o tamanho', () => {
  assert.equal(sanitize('São João da Boa Vista', 15), 'Sao Joao da Boa');
});
