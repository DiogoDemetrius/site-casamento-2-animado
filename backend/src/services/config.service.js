import { getSiteConfig } from '../config/siteConfig.js';

/**
 * Configuração pública consumida pelo frontend.
 * A lista inicial de presentes fica de fora: os presentes vêm do banco (GET /api/gifts).
 */
export const ConfigService = {
  getPublic() {
    const { presentes, ...rest } = getSiteConfig();
    return {
      ...rest,
      presentes: { texto: presentes.texto, valorLivre: presentes.valorLivre },
    };
  },
};
