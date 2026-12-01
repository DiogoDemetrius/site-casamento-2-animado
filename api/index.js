/**
 * Entrada da API na Vercel (função serverless).
 * Reaproveita o mesmo app Express usado no Docker; o vercel.json reescreve /api/* para cá.
 * Na primeira requisição de cada instância, aplica migrações e dados iniciais (com lock no banco).
 */
import { createApp } from '../backend/src/app.js';
import { prepare } from '../backend/src/bootstrap.js';

const app = createApp();
let ready;

/**
 * O rewrite do vercel.json manda /api/* para esta função e acrescenta o trecho capturado
 * como ?__apipath=. A Vercel preserva o caminho original em req.url; aqui só removemos
 * esse parâmetro extra (e, se o caminho vier como /api/index, reconstruímos o original).
 */
function restoreOriginalUrl(req) {
  const url = new URL(req.url, 'http://localhost');
  if (!url.searchParams.has('__apipath')) return;
  const captured = url.searchParams.get('__apipath');
  url.searchParams.delete('__apipath');
  const pathname = url.pathname === '/api/index' || url.pathname === '/api' ? `/api/${captured}` : url.pathname;
  req.url = `${pathname}${url.search}`;
}

export default async function handler(req, res) {
  restoreOriginalUrl(req);
  try {
    // Poucas tentativas: a função tem limite de tempo e o banco gerenciado já está no ar.
    ready ??= prepare({ dbAttempts: 3 });
    await ready;
  } catch (error) {
    ready = undefined; // tenta de novo na próxima requisição
    console.error('[api] falha ao preparar a aplicação:', error);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Serviço temporariamente indisponível' }));
    return;
  }
  app(req, res);
}
