import { ContributionService } from '../services/contribution.service.js';
import { DashboardService } from '../services/dashboard.service.js';
import { GiftService } from '../services/gift.service.js';
import { MessageService } from '../services/message.service.js';
import { RsvpService } from '../services/rsvp.service.js';

/** Área restrita do casal. Todas as rotas passam por requireAuth. */
export const AdminController = {
  async dashboard(_req, res) {
    res.json(await DashboardService.summary());
  },

  // Contribuições (avisos de Pix)
  async listContributions(req, res) {
    res.json(await ContributionService.list(req.validated.query));
  },
  async updateContributionStatus(req, res) {
    res.json(await ContributionService.updateStatus(req.validated.params.id, req.validated.body.status));
  },

  // Presentes
  async listGifts(_req, res) {
    res.json(await GiftService.listAll());
  },
  async createGift(req, res) {
    res.status(201).json(await GiftService.create(req.validated.body));
  },
  async updateGift(req, res) {
    res.json(await GiftService.update(req.validated.params.id, req.validated.body));
  },
  async deleteGift(req, res) {
    await GiftService.remove(req.validated.params.id);
    res.status(204).end();
  },

  // Confirmações de presença
  async listRsvps(_req, res) {
    res.json(await RsvpService.list());
  },
  async exportRsvps(_req, res) {
    res
      .type('text/csv; charset=utf-8')
      .attachment('confirmacoes.csv')
      .send(await RsvpService.exportCsv());
  },

  // Recados
  async listMessages(_req, res) {
    res.json(await MessageService.list());
  },
  async markMessageRead(req, res) {
    res.json(await MessageService.markRead(req.validated.params.id, req.validated.body.read));
  },
  async deleteMessage(req, res) {
    await MessageService.remove(req.validated.params.id);
    res.status(204).end();
  },
};
