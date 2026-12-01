import { z } from 'zod';

const trimmed = (max) => z.string().trim().max(max);
const name = trimmed(120).min(2, 'Informe o nome');
const idParam = z.object({ id: z.coerce.number().int().positive() });
const money = z.coerce.number().positive().max(1_000_000).multipleOf(0.01, 'Use no máximo 2 casas decimais');

export const idParamSchema = { params: idParam };

/** Presente da lista OU valor livre: exatamente um dos dois. */
const giftOrAmount = z
  .object({
    giftId: z.coerce.number().int().positive().optional(),
    amount: money.optional(),
  })
  .refine((data) => Boolean(data.giftId) !== Boolean(data.amount), {
    error: 'Envie giftId (presente da lista) ou amount (valor livre), não os dois',
  });

export const pixChargeSchema = { body: giftOrAmount };

export const contributionSchema = {
  body: z
    .object({
      giftId: z.coerce.number().int().positive().optional(),
      amount: money.optional(),
      guestName: name,
      message: trimmed(500).optional(),
      txid: z.string().regex(/^[A-Za-z0-9]{1,25}$/, 'txid inválido').optional(),
    })
    .refine((data) => Boolean(data.giftId) !== Boolean(data.amount), {
      error: 'Envie giftId (presente da lista) ou amount (valor livre), não os dois',
    }),
};

export const rsvpSchema = {
  body: z.object({
    name,
    phone: trimmed(30).optional(),
    attending: z.boolean(),
    adults: z.coerce.number().int().min(0).max(20).default(1),
    children: z.coerce.number().int().min(0).max(20).default(0),
    dietary: trimmed(120).optional(),
    notes: trimmed(500).optional(),
  }),
};

export const messageSchema = {
  body: z.object({
    author: name,
    body: trimmed(600).min(2, 'Escreva uma mensagem'),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.email('E-mail inválido'),
    password: z.string().min(1, 'Informe a senha').max(200),
  }),
};

export const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(8, 'A nova senha precisa ter pelo menos 8 caracteres').max(200),
  }),
};

const giftBody = z.object({
  title: trimmed(120).min(2),
  description: trimmed(300).default(''),
  price: money,
  icon: trimmed(40).default('gift'),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const giftCreateSchema = { body: giftBody };

export const giftUpdateSchema = {
  params: idParam,
  body: giftBody.partial().refine((data) => Object.keys(data).length > 0, { error: 'Nada para atualizar' }),
};

export const contributionListSchema = {
  query: z.object({ status: z.enum(['pending', 'confirmed', 'cancelled']).optional() }),
};

export const contributionStatusSchema = {
  params: idParam,
  body: z.object({ status: z.enum(['pending', 'confirmed', 'cancelled']) }),
};

export const messageReadSchema = {
  params: idParam,
  body: z.object({ read: z.boolean() }),
};
