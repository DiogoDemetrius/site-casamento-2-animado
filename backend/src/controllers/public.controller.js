import { ConfigService } from '../services/config.service.js';
import { ContributionService } from '../services/contribution.service.js';
import { GiftService } from '../services/gift.service.js';
import { MessageService } from '../services/message.service.js';
import { RsvpService } from '../services/rsvp.service.js';

/** Endpoints abertos ao público (convidados). Nenhum deles devolve totais nem dados de outros convidados. */
export const PublicController = {
  getConfig(_req, res) {
    res.json(ConfigService.getPublic());
  },

  async listGifts(_req, res) {
    res.json(await GiftService.listPublic());
  },

  async createPixCharge(req, res) {
    res.status(201).json(await ContributionService.createCharge(req.validated.body));
  },

  async registerContribution(req, res) {
    res.status(201).json(await ContributionService.register(req.validated.body));
  },

  async submitRsvp(req, res) {
    const result = await RsvpService.submit(req.validated.body);
    res.status(result.updated ? 200 : 201).json(result);
  },

  async submitMessage(req, res) {
    res.status(201).json(await MessageService.submit(req.validated.body));
  },
};
