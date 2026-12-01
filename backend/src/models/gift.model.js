import { query } from '../db/pool.js';

// `db` permite usar o client de uma transação (seed); por padrão, o pool.
const pool = { query };

const COLUMNS = `id, title, description, price_cents AS "priceCents", icon, active,
  sort_order AS "sortOrder", created_at AS "createdAt", updated_at AS "updatedAt"`;

// Mapeia campos da API para colunas do banco (lista branca contra SQL injection em UPDATE dinâmico).
const UPDATABLE = {
  title: 'title',
  description: 'description',
  priceCents: 'price_cents',
  icon: 'icon',
  active: 'active',
  sortOrder: 'sort_order',
};

export const GiftModel = {
  async findAll({ onlyActive = false } = {}) {
    const where = onlyActive ? 'WHERE active = TRUE' : '';
    const { rows } = await query(`SELECT ${COLUMNS} FROM gifts ${where} ORDER BY sort_order, id`);
    return rows;
  },

  async findById(id) {
    const { rows } = await query(`SELECT ${COLUMNS} FROM gifts WHERE id = $1`, [id]);
    return rows[0] ?? null;
  },

  async count(db = pool) {
    const { rows } = await db.query('SELECT COUNT(*) AS total FROM gifts');
    return rows[0].total;
  },

  async create({ title, description = '', priceCents, icon = 'gift', active = true, sortOrder = 0 }, db = pool) {
    const { rows } = await db.query(
      `INSERT INTO gifts (title, description, price_cents, icon, active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
      [title, description, priceCents, icon, active, sortOrder],
    );
    return rows[0];
  },

  async update(id, changes) {
    const entries = Object.entries(changes).filter(([key, value]) => UPDATABLE[key] && value !== undefined);
    if (entries.length === 0) return this.findById(id);

    const sets = entries.map(([key], index) => `${UPDATABLE[key]} = $${index + 2}`);
    const { rows } = await query(
      `UPDATE gifts SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $1 RETURNING ${COLUMNS}`,
      [id, ...entries.map(([, value]) => value)],
    );
    return rows[0] ?? null;
  },

  async remove(id) {
    const { rowCount } = await query('DELETE FROM gifts WHERE id = $1', [id]);
    return rowCount > 0;
  },
};
