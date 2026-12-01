import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { env } from './env.js';

const hex = z.string().regex(/^#[0-9a-fA-F]{3,8}$/, 'cor deve estar no formato #RRGGBB');

const siteConfigSchema = z.object({
  casal: z.object({
    pessoa1: z.string().min(1),
    pessoa2: z.string().min(1),
    monograma: z.string().max(6).optional(),
  }),
  evento: z.object({
    data: z.iso.datetime({ offset: true, error: 'evento.data deve ser ISO 8601 com fuso, ex.: 2027-09-12T16:00:00-03:00' }),
    cidade: z.string().min(1),
  }),
  seo: z.object({
    titulo: z.string().min(1),
    descricao: z.string().default(''),
  }),
  tema: z.object({
    cores: z.object({
      fundo: hex,
      superficie: hex,
      texto: hex,
      textoSuave: hex,
      primaria: hex,
      sobrePrimaria: hex,
      acento: hex,
      linha: hex,
    }),
    fontes: z.object({
      titulos: z.string().min(1),
      texto: z.string().min(1),
      destaque: z.string().min(1),
      googleFontsUrl: z.url().optional(),
    }),
  }),
  imagens: z.object({
    capa: z.string().min(1),
  }),
  textos: z.object({
    saudacao: z.string(),
    rodape: z.string().default(''),
  }),
  historia: z
    .array(z.object({ data: z.string(), titulo: z.string(), texto: z.string(), foto: z.string().optional() }))
    .default([]),
  locais: z
    .array(
      z.object({
        tipo: z.string(),
        nome: z.string(),
        horario: z.string(),
        endereco: z.string(),
        mapaUrl: z.url().optional(),
        observacoes: z.string().optional(),
      }),
    )
    .default([]),
  traje: z.object({ titulo: z.string(), texto: z.string() }).optional(),
  cronograma: z.array(z.object({ hora: z.string(), descricao: z.string() })).default([]),
  rsvp: z.object({
    ativo: z.boolean().default(true),
    prazo: z.iso.date().optional(),
    texto: z.string().default(''),
    maxAdultos: z.number().int().min(1).default(6),
    maxCriancas: z.number().int().min(0).default(6),
    restricoes: z.array(z.string()).default([]),
  }),
  presentes: z.object({
    texto: z.string().default(''),
    valorLivre: z.object({
      ativo: z.boolean().default(true),
      minimo: z.number().positive().default(10),
      maximo: z.number().positive().default(50000),
    }),
    listaInicial: z
      .array(
        z.object({
          titulo: z.string().min(1).max(120),
          descricao: z.string().max(300).default(''),
          valor: z.number().positive(),
          icone: z.string().default('gift'),
        }),
      )
      .default([]),
  }),
  informacoes: z.array(z.object({ titulo: z.string(), texto: z.string(), icone: z.string().default('info') })).default([]),
  recados: z.object({ ativo: z.boolean().default(true), texto: z.string().default('') }),
  galeria: z.object({
    liberadaEm: z.iso.date().optional(),
    texto: z.string().default(''),
    fotos: z.array(z.object({ src: z.string(), legenda: z.string().default('') })).default([]),
  }),
  contato: z.object({ nome: z.string(), whatsapp: z.string() }).optional(),
  // Layout imersivo: envelope na abertura e bolo 3D na história. Tudo tem valor padrão.
  imersivo: z
    .object({
      envelope: z
        .object({
          papel: hex.default('#efe6d6'),
          papelInterno: hex.default('#d9ccb4'),
          lacre: hex.default('#7a2331'),
          dica: z.string().default('Role para abrir o convite'),
          textoCartao: z.string().default('têm a alegria de convidar você para o seu casamento'),
        })
        .prefault({}),
      bolo: z
        .object({
          ativo: z.boolean().default(true),
          titulo: z.string().default('Camada por camada'),
          cobertura: hex.default('#f6f1e8'),
          fita: hex.optional(),
          flores: hex.default('#e7b3ad'),
          final: z.string().default('E assim, camada por camada, construímos a nossa história.'),
        })
        .prefault({}),
    })
    .prefault({}),
});

let cached;

/** Lê e valida o arquivo de configuração do casal (uma vez por processo). */
export function getSiteConfig() {
  if (cached) return cached;
  let raw;
  try {
    raw = JSON.parse(readFileSync(env.SITE_CONFIG_PATH, 'utf8'));
  } catch (error) {
    throw new Error(`Não foi possível ler ${env.SITE_CONFIG_PATH}: ${error.message}`);
  }
  const parsed = siteConfigSchema.safeParse(raw);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Arquivo de configuração do site inválido:\n${problems}`);
  }
  cached = Object.freeze(parsed.data);
  return cached;
}
