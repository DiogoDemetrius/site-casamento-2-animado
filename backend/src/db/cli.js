// Uso: node src/db/cli.js migrate | seed
import { runMigrations } from './migrate.js';
import { runSeed } from './seed.js';
import { pool, waitForDatabase, withTransaction } from './pool.js';

const command = process.argv[2];

try {
  await waitForDatabase();
  if (command === 'migrate') await withTransaction(runMigrations);
  else if (command === 'seed') await withTransaction(runSeed);
  else throw new Error('Comando desconhecido. Use "migrate" ou "seed".');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
