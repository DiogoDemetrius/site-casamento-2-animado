import { query } from '../db/pool.js';

const COLUMNS = `id, gift_id AS "giftId", gift_title AS "giftTitle", amount_cents AS "amountCents",
  guest_name AS "guestName", guest_message AS "guestMessage", txid, status,
  created_at AS "createdAt", confirmed_at AS "confirmedAt"`;

export const ContributionModel = {
  async create({ giftId, giftTitle, amountCents, guestName, guestMessage, txid }) {
    const { rows } = await query(
      `INSERT INTO contributions (gift_id, gift_title, amount_cents, guest_name, guest_message, txid)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
      [giftId, giftTitle, amountCents, guestName, guestMessage, txid],
    );
    return rows[0];
  },

  async findAll({ status } = {}) {
    const params = [];
    let where = '';
    if (status) {
      params.push(status);
      where = 'WHERE status = $1';
    }
    const { rows } = await query(`SELECT ${COLUMNS} FROM contributions ${where} ORDER BY created_at DESC`, params);
    return rows;
  },

  async updateStatus(id, status) {
    const { rows } = await query(
      `UPDATE contributions
          SET status = $2::contribution_status,
              confirmed_at = CASE WHEN $2::contribution_status = 'confirmed' THEN NOW() ELSE NULL END
        WHERE id = $1
      RETURNING ${COLUMNS}`,
      [id, status],
    );
    return rows[0] ?? null;
  },

  async summary() {
    const { rows } = await query(`
      SELECT
        COALESCE(SUM(amount_cents) FILTER (WHERE status = 'confirmed'), 0) AS "confirmedCents",
        COALESCE(SUM(amount_cents) FILTER (WHERE status = 'pending'), 0)   AS "pendingCents",
        COUNT(*) FILTER (WHERE status = 'confirmed') AS "confirmedCount",
        COUNT(*) FILTER (WHERE status = 'pending')   AS "pendingCount",
        COUNT(DISTINCT gift_id) FILTER (WHERE status <> 'cancelled' AND gift_id IS NOT NULL) AS "giftsChosen"
      FROM contributions
    `);
    return rows[0];
  },
};
