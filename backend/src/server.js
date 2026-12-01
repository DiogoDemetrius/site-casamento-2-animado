import { env } from './config/env.js';
import { createApp } from './app.js';
import { prepare } from './bootstrap.js';
import { pool } from './db/pool.js';

async function bootstrap() {
  await prepare();

  const server = createApp().listen(env.PORT, () => {
    console.log(`[api] ouvindo na porta ${env.PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`[api] ${signal} recebido, encerrando...`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

bootstrap().catch((error) => {
  console.error(`[api] falha ao iniciar:\n${error.message}`);
  process.exit(1);
});
