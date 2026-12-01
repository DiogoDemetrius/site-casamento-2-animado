import { getSiteConfig } from '../config/siteConfig.js';
import { RsvpModel } from '../models/rsvp.model.js';
import { AppError } from '../utils/AppError.js';

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  // Evita injeção de fórmulas ao abrir no Excel/Sheets.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const RsvpService = {
  async submit(input) {
    const { rsvp } = getSiteConfig();
    if (!rsvp.ativo) throw AppError.badRequest('A confirmação de presença está encerrada');
    if (rsvp.prazo && new Date() > new Date(`${rsvp.prazo}T23:59:59-03:00`)) {
      throw AppError.badRequest('O prazo para confirmar presença terminou');
    }
    if (input.adults > rsvp.maxAdultos || input.children > rsvp.maxCriancas) {
      throw AppError.badRequest('Quantidade de pessoas acima do permitido');
    }

    const data = input.attending ? input : { ...input, adults: 0, children: 0 };
    const saved = await RsvpModel.upsert(data);
    return { id: saved.id, attending: saved.attending, updated: !saved.created };
  },

  list() {
    return RsvpModel.findAll();
  },

  async exportCsv() {
    const rows = await RsvpModel.findAll();
    const header = ['Nome', 'Telefone', 'Vai', 'Adultos', 'Crianças', 'Restrição alimentar', 'Observações', 'Respondido em'];
    const lines = rows.map((r) =>
      [r.name, r.phone, r.attending ? 'Sim' : 'Não', r.adults, r.children, r.dietary, r.notes, r.updatedAt.toISOString()]
        .map(csvCell)
        .join(';'),
    );
    // BOM para o Excel reconhecer UTF-8 (acentos).
    return `﻿${[header.map(csvCell).join(';'), ...lines].join('\n')}`;
  },
};
