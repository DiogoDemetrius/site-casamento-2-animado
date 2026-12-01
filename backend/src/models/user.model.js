import { query } from '../db/pool.js';

// `db` permite usar o client de uma transação (seed); por padrão, o pool.
const pool = { query };

const PUBLIC_COLUMNS = 'id, name, email, created_at AS "createdAt"';

export const UserModel = {
  async findByEmail(email, db = pool) {
    const { rows } = await db.query(
      `SELECT ${PUBLIC_COLUMNS}, password_hash AS "passwordHash" FROM users WHERE LOWER(email) = LOWER($1)`,
      [email],
    );
    return rows[0] ?? null;
  },

  async findById(id) {
    const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
    return rows[0] ?? null;
  },

  async findPasswordHash(id) {
    const { rows } = await query('SELECT password_hash AS "passwordHash" FROM users WHERE id = $1', [id]);
    return rows[0]?.passwordHash ?? null;
  },

  async create({ name, email, passwordHash }, db = pool) {
    const { rows } = await db.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING ${PUBLIC_COLUMNS}`,
      [name, email, passwordHash],
    );
    return rows[0];
  },

  async updatePassword(id, passwordHash) {
    await query('UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1', [id, passwordHash]);
  },
};
