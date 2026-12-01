import { query } from '../db/pool.js';

const COLUMNS = 'id, author, body, read, created_at AS "createdAt"';

export const MessageModel = {
  async create({ author, body }) {
    const { rows } = await query(
      `INSERT INTO messages (author, body) VALUES ($1, $2) RETURNING ${COLUMNS}`,
      [author, body],
    );
    return rows[0];
  },

  async findAll() {
    const { rows } = await query(`SELECT ${COLUMNS} FROM messages ORDER BY created_at DESC`);
    return rows;
  },

  async markRead(id, read) {
    const { rows } = await query(`UPDATE messages SET read = $2 WHERE id = $1 RETURNING ${COLUMNS}`, [id, read]);
    return rows[0] ?? null;
  },

  async remove(id) {
    const { rowCount } = await query('DELETE FROM messages WHERE id = $1', [id]);
    return rowCount > 0;
  },

  async summary() {
    const { rows } = await query('SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE NOT read) AS unread FROM messages');
    return rows[0];
  },
};
