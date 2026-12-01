import { randomBytes } from 'node:crypto';
import QRCode from 'qrcode';
import { env } from '../config/env.js';
import { buildPixPayload, sanitize } from '../utils/brcode.js';

/** Identificador curto e único para ajudar o casal a conferir o Pix no extrato. */
export function generateTxid() {
  return `CAS${randomBytes(9).toString('hex').toUpperCase()}`; // 21 caracteres
}

/** Gera o código copia e cola e a imagem do QR Code (data URL PNG) para um valor. */
export async function createPixCharge({ amountCents }) {
  const txid = generateTxid();
  const payload = buildPixPayload({
    key: env.PIX_KEY,
    name: env.PIX_RECEIVER_NAME,
    city: env.PIX_CITY,
    amount: amountCents / 100,
    txid,
  });
  const qrCode = await QRCode.toDataURL(payload, { errorCorrectionLevel: 'M', margin: 1, width: 360 });
  return { txid, payload, qrCode, receiverName: sanitize(env.PIX_RECEIVER_NAME, 25) };
}
