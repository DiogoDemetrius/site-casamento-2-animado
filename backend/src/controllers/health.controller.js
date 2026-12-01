import { query } from '../db/pool.js';

export const HealthController = {
  async check(_req, res) {
    try {
      await query('SELECT 1');
      res.json({ status: 'ok', database: 'ok' });
    } catch {
      res.status(503).json({ status: 'degraded', database: 'unavailable' });
    }
  },
};
