import { GiftModel } from '../models/gift.model.js';
import { AppError } from '../utils/AppError.js';
import { toCents } from '../utils/money.js';

/** Formato público: sem datas internas nem status de ativação. */
function toPublic(gift) {
  return {
    id: gift.id,
    title: gift.title,
    description: gift.description,
    price: gift.priceCents / 100,
    icon: gift.icon,
  };
}

function toAdmin(gift) {
  const { priceCents, ...rest } = gift;
  return { ...rest, price: priceCents / 100 };
}

function fromInput({ price, ...rest }) {
  return { ...rest, priceCents: price === undefined ? undefined : toCents(price) };
}

export const GiftService = {
  async listPublic() {
    return (await GiftModel.findAll({ onlyActive: true })).map(toPublic);
  },

  async listAll() {
    return (await GiftModel.findAll()).map(toAdmin);
  },

  /** Usado pelo Pix: o valor vem sempre do banco, nunca do navegador. */
  async getActiveOrFail(id) {
    const gift = await GiftModel.findById(id);
    if (!gift || !gift.active) throw AppError.notFound('Presente não encontrado');
    return gift;
  },

  async create(input) {
    return toAdmin(await GiftModel.create(fromInput(input)));
  },

  async update(id, input) {
    const gift = await GiftModel.update(id, fromInput(input));
    if (!gift) throw AppError.notFound('Presente não encontrado');
    return toAdmin(gift);
  },

  async remove(id) {
    if (!(await GiftModel.remove(id))) throw AppError.notFound('Presente não encontrado');
  },
};
