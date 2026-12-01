import { query } from '../db/pool.js';

const COLUMNS = `id, name, phone, attending, adults, children, dietary, notes,
  created_at AS "createdAt", updated_at AS "updatedAt"`;

export const RsvpModel = {
  /** Cria ou atualiza a confirmação (o nome é a chave, sem diferenciar maiúsculas). */
  async upsert({ name, phone, attending, adults, children, dietary, notes }) {
    const { rows } = await query(
      `INSERT INTO rsvps (name, phone, attending, adults, children, dietary, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (LOWER(name)) DO UPDATE
         SET phone = EXCLUDED.phone, attending = EXCLUDED.attending, adults = EXCLUDED.adults,
             children = EXCLUDED.children, dietary = EXCLUDED.dietary, notes = EXCLUDED.notes,
             updated_at = NOW()
       RETURNING ${COLUMNS}, (xmax = 0) AS created`,
      [name, phone, attending, adults, children, dietary, notes],
    );
    return rows[0];
  },

  async findAll() {
    const { rows } = await query(`SELECT ${COLUMNS} FROM rsvps ORDER BY created_at DESC`);
    return rows;
  },

  async summary() {
    const { rows } = await query(`
      SELECT
        COALESCE(SUM(adults) FILTER (WHERE attending), 0)   AS adults,
        COALESCE(SUM(children) FILTER (WHERE attending), 0) AS children,
        COUNT(*) FILTER (WHERE attending)     AS "attendingResponses",
        COUNT(*) FILTER (WHERE NOT attending) AS declined,
        COUNT(*) FILTER (WHERE attending AND dietary IS NOT NULL AND dietary <> '') AS "withDietary"
      FROM rsvps
    `);
    return rows[0];
  },
};
