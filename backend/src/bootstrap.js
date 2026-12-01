import { getSiteConfig } from './config/siteConfig.js';
import { waitForDatabase, withTransaction } from './db/pool.js';
import { runMigrations } from './db/migrate.js';
import { runSeed } from './db/seed.js';

// Chave fixa do lock: impede que duas instâncias (ex.: funções serverless subindo juntas)
// rodem migrações e seed ao mesmo tempo. O lock é de transação, então também funciona
// com poolers em modo transação (Supabase porta 6543).
const MIGRATION_LOCK_KEY = 7_420_113;

/** Deixa a aplicação pronta: valida a configuração, espera o banco, aplica migrações e dados iniciais. */
export async function prepare({ dbAttempts } = {}) {
  getSiteConfig();
  await waitForDatabase(dbAttempts ? { attempts: dbAttempts } : undefined);

  await withTransaction(async (client) => {
    await client.query('SELECT pg_advisory_xact_lock($1)', [MIGRATION_LOCK_KEY]);
    await runMigrations(client);
    await runSeed(client);
  });
}
