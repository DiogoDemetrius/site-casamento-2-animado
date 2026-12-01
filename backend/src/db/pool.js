import pg from 'pg';
import { env } from '../config/env.js';

// NUMERIC e BIGINT voltam como string no driver; os valores de dinheiro são
// guardados em centavos (INTEGER), então só convertemos o BIGINT dos COUNT/SUM.
pg.types.setTypeParser(20, (value) => Number.parseInt(value, 10));

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: env.DB_POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  // O pooler do Supabase usa certificado próprio: a conexão é criptografada,
  // mas sem validar a cadeia de certificados.
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : undefined,
});

pool.on('error', (error) => {
  console.error('[db] erro inesperado no pool:', error.message);
});

export function query(text, params) {
  return pool.query(text, params);
}

/** Executa `work` dentro de uma transação, com rollback em caso de erro. */
export async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/** Aguarda o banco aceitar conexões (útil na subida do container). */
export async function waitForDatabase({ attempts = 30, delayMs = 1000 } = {}) {
  for (let i = 1; i <= attempts; i += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (error) {
      console.warn(`[db] tentativa ${i}/${attempts} de conexão falhou: ${error.message}`);
      if (i === attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
