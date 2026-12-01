/**
 * Geração do "Pix Copia e Cola" (BR Code) estático, no padrão EMV usado pelo Banco Central.
 * Cada campo é ID (2 dígitos) + tamanho (2 dígitos) + valor; o campo 63 é o CRC16-CCITT.
 */

export function field(id, value) {
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

/** Remove acentos e caracteres fora do conjunto aceito pelos bancos. */
export function sanitize(text, maxLength) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 .\-]/g, '')
    .trim()
    .slice(0, maxLength);
}

/** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), em hexadecimal maiúsculo. */
export function crc16(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Monta o payload completo do Pix. `amount` em reais; `txid` alfanumérico até 25 caracteres. */
export function buildPixPayload({ key, name, city, amount, txid = '***', description }) {
  const merchantAccount =
    field('00', 'br.gov.bcb.pix') + field('01', key) + (description ? field('02', sanitize(description, 40)) : '');

  const payload =
    field('00', '01') +
    field('26', merchantAccount) +
    field('52', '0000') +
    field('53', '986') +
    (amount > 0 ? field('54', amount.toFixed(2)) : '') +
    field('58', 'BR') +
    field('59', sanitize(name, 25)) +
    field('60', sanitize(city, 15)) +
    field('62', field('05', txid)) +
    '6304';

  return payload + crc16(payload);
}

