import { z } from 'zod';

const booleanFromString = (defaultValue) =>
  z
    .enum(['true', 'false', '1', '0'])
    .default(defaultValue)
    .transform((value) => value === 'true' || value === '1');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória'),
  // Bancos gerenciados (Supabase, Neon) exigem SSL; o Postgres do Docker não.
  DB_SSL: booleanFromString('false'),
  // Em funções serverless use poucas conexões por instância (ex.: 2).
  DB_POOL_MAX: z.coerce.number().int().min(1).max(50).default(10),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa ter pelo menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  COUPLE_NAME: z.string().min(1).default('Casal'),
  COUPLE_EMAIL: z.email('COUPLE_EMAIL precisa ser um e-mail válido'),
  COUPLE_PASSWORD: z.string().min(8, 'COUPLE_PASSWORD precisa ter pelo menos 8 caracteres'),
  PIX_KEY: z.string().min(1, 'PIX_KEY é obrigatória').max(77),
  PIX_RECEIVER_NAME: z.string().min(1, 'PIX_RECEIVER_NAME é obrigatório'),
  PIX_CITY: z.string().min(1, 'PIX_CITY é obrigatória'),
  SITE_CONFIG_PATH: z.string().default('/app/site-config/site.config.json'),
  CORS_ORIGIN: z.string().optional(),
  TRUST_PROXY: booleanFromString('true'),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    // Falha cedo: sem variáveis válidas a API não deve subir.
    throw new Error(`Variáveis de ambiente inválidas:\n${problems}`);
  }
  return Object.freeze(parsed.data);
}

export const env = loadEnv();
export const isProduction = env.NODE_ENV === 'production';
