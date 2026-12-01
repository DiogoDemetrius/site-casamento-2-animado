import { getSiteConfig } from '../config/siteConfig.js';
import { MessageModel } from '../models/message.model.js';
import { AppError } from '../utils/AppError.js';

export const MessageService = {
  async submit({ author, body }) {
    if (!getSiteConfig().recados.ativo) throw AppError.badRequest('O envio de recados está desativado');
    const message = await MessageModel.create({ author, body });
    return { id: message.id };
  },

  list() {
    return MessageModel.findAll();
  },

  async markRead(id, read) {
    const message = await MessageModel.markRead(id, read);
    if (!message) throw AppError.notFound('Recado não encontrado');
    return message;
  },

  async remove(id) {
    if (!(await MessageModel.remove(id))) throw AppError.notFound('Recado não encontrado');
  },
};
