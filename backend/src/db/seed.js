import { env } from '../config/env.js';
import { getSiteConfig } from '../config/siteConfig.js';
import { UserModel } from '../models/user.model.js';
import { GiftModel } from '../models/gift.model.js';
import { hashPassword } from '../services/auth.service.js';
import { toCents } from '../utils/money.js';

/**
 * Dados iniciais idempotentes:
 * - cria o login do casal a partir do .env se ainda não existir;
 * - carrega a lista de presentes do arquivo de configuração se a tabela estiver vazia.
 * Rodar de novo não duplica nada nem sobrescreve alterações feitas pelo painel.
 * Recebe o client da transação aberta em bootstrap.js.
 */
export async function runSeed(client) {
  const existingUser = await UserModel.findByEmail(env.COUPLE_EMAIL, client);
  if (!existingUser) {
    await UserModel.create(
      { name: env.COUPLE_NAME, email: env.COUPLE_EMAIL, passwordHash: await hashPassword(env.COUPLE_PASSWORD) },
      client,
    );
    console.log(`[seed] login do casal criado para ${env.COUPLE_EMAIL}`);
  }

  if ((await GiftModel.count(client)) === 0) {
    const { listaInicial } = getSiteConfig().presentes;
    for (const [index, gift] of listaInicial.entries()) {
      await GiftModel.create(
        {
          title: gift.titulo,
          description: gift.descricao,
          priceCents: toCents(gift.valor),
          icon: gift.icone,
          sortOrder: index,
        },
        client,
      );
    }
    console.log(`[seed] ${listaInicial.length} presentes carregados da configuração`);
  }
}
