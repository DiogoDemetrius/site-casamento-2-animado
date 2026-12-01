import { getSiteConfig } from '../config/siteConfig.js';
import { ContributionModel } from '../models/contribution.model.js';
import { AppError } from '../utils/AppError.js';
import { toCents } from '../utils/money.js';
import { GiftService } from './gift.service.js';
import { createPixCharge } from './pix.service.js';

const FREE_VALUE_TITLE = 'Valor livre';

/** Resolve o valor e o título a partir do presente (banco) ou do valor livre (validado pela configuração). */
async function resolveItem({ giftId, amount }) {
  if (giftId) {
    const gift = await GiftService.getActiveOrFail(giftId);
    return { giftId: gift.id, title: gift.title, amountCents: gift.priceCents };
  }

  const { valorLivre } = getSiteConfig().presentes;
  if (!valorLivre.ativo) throw AppError.badRequest('Valor livre não está disponível');
  if (amount < valorLivre.minimo || amount > valorLivre.maximo) {
    throw AppError.badRequest(`O valor deve estar entre R$ ${valorLivre.minimo} e R$ ${valorLivre.maximo}`);
  }
  return { giftId: null, title: FREE_VALUE_TITLE, amountCents: toCents(amount) };
}

function toAdmin({ amountCents, ...rest }) {
  return { ...rest, amount: amountCents / 100 };
}

export const ContributionService = {
  /** Gera o QR Pix de um presente ou de um valor livre. Não grava nada no banco. */
  async createCharge(input) {
    const item = await resolveItem(input);
    const charge = await createPixCharge({ amountCents: item.amountCents });
    return { ...charge, giftId: item.giftId, title: item.title, amount: item.amountCents / 100 };
  },

  /** Registra o aviso do convidado ("Já fiz o Pix"); fica pendente até o casal conferir no extrato. */
  async register({ giftId, amount, guestName, message, txid }) {
    const item = await resolveItem({ giftId, amount });
    const contribution = await ContributionModel.create({
      giftId: item.giftId,
      giftTitle: item.title,
      amountCents: item.amountCents,
      guestName,
      guestMessage: message || null,
      txid: txid || null,
    });
    // Resposta pública mínima: não expõe totais nem dados de outros convidados.
    return { id: contribution.id, status: contribution.status };
  },

  async list(filters) {
    return (await ContributionModel.findAll(filters)).map(toAdmin);
  },

  async updateStatus(id, status) {
    const contribution = await ContributionModel.updateStatus(id, status);
    if (!contribution) throw AppError.notFound('Contribuição não encontrada');
    return toAdmin(contribution);
  },
};
