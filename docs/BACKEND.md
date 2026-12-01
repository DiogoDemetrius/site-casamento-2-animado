# Backend — documentação

API em Node.js 22 + Express 5 com PostgreSQL 16. A documentação interativa (Swagger UI) fica em
**`/api/docs`** e o JSON OpenAPI em **`/api/docs/openapi.json`**. A fonte da especificação é
`backend/src/docs/openapi.yaml`.

## Arquitetura MVC

```
backend/src/
├── server.js              Sobe o servidor HTTP no Docker (usa bootstrap.js)
├── bootstrap.js           Valida config, espera o banco e roda migrações + seed numa transação com lock (pg_advisory_xact_lock)
├── app.js                 Express: segurança (helmet), JSON, logs, rotas e tratamento de erros
├── config/
│   ├── env.js             Lê e valida as variáveis de ambiente (Zod). Falha cedo se algo estiver errado
│   └── siteConfig.js      Lê e valida config/site.config.json
├── db/
│   ├── pool.js            Pool do PostgreSQL (pg) e helper de transação
│   ├── migrate.js         Executor de migrações SQL (tabela schema_migrations)
│   ├── migrations/        Arquivos .sql numerados, aplicados em ordem
│   ├── seed.js            Cria o login do casal e a lista inicial de presentes (idempotente)
│   └── cli.js             npm run migrate | npm run seed
├── models/                Acesso a dados: só SQL parametrizado, sem regra de negócio
├── services/              Regras de negócio (Pix, autenticação, presentes, RSVP, recados, painel)
├── controllers/           Traduzem HTTP ↔ services (status, corpo da resposta)
├── routes/                Mapeiam URL + método → middlewares + controller
├── middlewares/           auth (JWT), validate (Zod), rate limit, erros
├── validators/schemas.js  Schemas Zod de body/params/query de cada rota
├── utils/                 AppError, conversão de dinheiro, geração do BR Code (Pix)
└── docs/openapi.yaml      Especificação OpenAPI 3 (Swagger)
```

Fluxo de uma requisição: `route → validate → (requireAuth) → controller → service → model → PostgreSQL`.

Decisões:
- **Dinheiro em centavos** (`INTEGER`) no banco; a API recebe e devolve reais.
- **Valor do Pix vem do banco**: para um presente, o navegador envia só o `giftId`.
- **Validação na borda** com Zod; dados limpos ficam em `req.validated`.
- **Erros centralizados**: services lançam `AppError(status, mensagem)`; o `errorHandler` responde em JSON e
  esconde detalhes internos em produção.
- **Segurança**: senha com bcrypt (12 rounds), JWT HS256 com expiração, comparação de senha com tempo
  constante mesmo para e-mail inexistente, rate limit no login (10 erros / 15 min) e nos envios públicos
  (30 / 10 min), Helmet, corpo JSON limitado a 50 KB, SQL sempre parametrizado, CSV protegido contra
  injeção de fórmula, container rodando sem root, banco sem porta exposta.

Na Vercel, o mesmo `app.js` é exportado como função serverless em `api/index.js` (raiz do repositório).
Na primeira requisição de cada instância, `prepare()` aplica migrações e seed numa única transação;
o lock de transação evita que duas instâncias façam isso ao mesmo tempo e funciona com o pooler em modo transação.

## Variáveis de ambiente

| Variável | Obrigatória | Padrão | Descrição |
|---|---|---|---|
| `NODE_ENV` | não | `production` | `production`, `development` ou `test` |
| `PORT` | não | `3000` | Porta interna da API |
| `DATABASE_URL` | sim | — | URL do Postgres. No Docker é montada pelo compose a partir de `POSTGRES_*` |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | sim (Docker) | — | Banco criado pelo container `db` |
| `DB_SSL` | não | `false` | `true` para bancos gerenciados (Supabase, Neon). Criptografa a conexão sem validar a cadeia do certificado |
| `DB_POOL_MAX` | não | `10` | Conexões por instância da API. Na Vercel use `2` |
| `JWT_SECRET` | sim | — | Segredo do JWT (mín. 32 caracteres) |
| `JWT_EXPIRES_IN` | não | `8h` | Validade do token (`8h`, `1d`...) |
| `COUPLE_NAME` | não | `Casal` | Nome exibido no painel |
| `COUPLE_EMAIL` | sim | — | E-mail de login do casal (criado no primeiro start) |
| `COUPLE_PASSWORD` | sim | — | Senha inicial (mín. 8). Só é usada se o usuário ainda não existir |
| `PIX_KEY` | sim | — | Chave Pix do casal |
| `PIX_RECEIVER_NAME` | sim | — | Nome do titular (cortado em 25 caracteres, sem acentos) |
| `PIX_CITY` | sim | — | Cidade do titular (cortada em 15 caracteres, sem acentos) |
| `SITE_CONFIG_PATH` | não | `/app/site-config/site.config.json` | Caminho do arquivo de configuração |
| `CORS_ORIGIN` | não | vazio | Origens liberadas, separadas por vírgula (só se o front estiver em outro domínio) |
| `TRUST_PROXY` | não | `true` | Confia no `X-Forwarded-For` do Nginx (IP real para o rate limit) |

## Modelo do banco

```
users                          gifts                           contributions
──────────────────────         ──────────────────────          ─────────────────────────────
id            serial PK        id           serial PK          id            serial PK
name          varchar(120)     title        varchar(120)       gift_id       int FK → gifts (SET NULL)
email         varchar(160) UQ  description  varchar(300)       gift_title    varchar(120)
password_hash varchar(100)     price_cents  int > 0            amount_cents  int > 0
created_at    timestamptz      icon         varchar(40)        guest_name    varchar(120)
updated_at    timestamptz      active       boolean            guest_message varchar(500) null
                               sort_order   int                txid          varchar(25) null
                               created_at   timestamptz        status        enum(pending|confirmed|cancelled)
                               updated_at   timestamptz        created_at    timestamptz
                                                               confirmed_at  timestamptz null

rsvps                                       messages
──────────────────────────────              ──────────────────────
id         serial PK                        id         serial PK
name       varchar(120)  UQ (lower(name))   author     varchar(120)
phone      varchar(30) null                 body       varchar(600)
attending  boolean                          read       boolean
adults     smallint >= 0                    created_at timestamptz
children   smallint >= 0
dietary    varchar(120) null
notes      varchar(500) null
created_at / updated_at timestamptz
```

- `contributions.gift_title` guarda o nome do presente no momento do aviso: se o presente for excluído
  depois, o histórico continua legível.
- `rsvps` tem índice único em `LOWER(name)`: reenviar o formulário com o mesmo nome atualiza a resposta.
- Novas mudanças de esquema: crie `backend/src/db/migrations/002_descricao.sql`. Ela roda sozinha no próximo start.

## Endpoints

Base: `/api`. Respostas de erro sempre no formato `{ "error": "mensagem", "details": [ { "field", "message" } ] }`.
Rotas autenticadas exigem `Authorization: Bearer <token>`; sem token ou com token inválido/expirado → `401`.

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/health` | não | Status da API e do banco |
| GET | `/config` | não | Configuração pública do site |
| GET | `/gifts` | não | Presentes ativos |
| POST | `/pix/charges` | não | Gera QR Pix de um presente ou valor livre |
| POST | `/contributions` | não | Convidado avisa que fez o Pix |
| POST | `/rsvps` | não | Confirma ou atualiza presença |
| POST | `/messages` | não | Envia recado privado ao casal |
| POST | `/auth/login` | não | Login do casal |
| GET | `/auth/me` | sim | Usuário logado |
| PUT | `/auth/password` | sim | Troca a senha |
| GET | `/admin/dashboard` | sim | Resumo: valores, presentes, convidados, recados |
| GET | `/admin/contributions` | sim | Lista avisos de Pix (`?status=pending\|confirmed\|cancelled`) |
| PATCH | `/admin/contributions/:id` | sim | Muda o status de um aviso |
| GET | `/admin/gifts` | sim | Lista todos os presentes |
| POST | `/admin/gifts` | sim | Cria presente |
| PATCH | `/admin/gifts/:id` | sim | Edita presente (parcial) |
| DELETE | `/admin/gifts/:id` | sim | Exclui presente |
| GET | `/admin/rsvps` | sim | Lista confirmações |
| GET | `/admin/rsvps/export` | sim | CSV das confirmações |
| GET | `/admin/messages` | sim | Lista recados |
| PATCH | `/admin/messages/:id` | sim | Marca recado como lido/não lido |
| DELETE | `/admin/messages/:id` | sim | Exclui recado |
| GET | `/docs` | não | Swagger UI |
| GET | `/docs/openapi.json` | não | Especificação OpenAPI |

### Sistema

**GET `/health`** — sem autenticação
```json
// 200
{ "status": "ok", "database": "ok" }
// 503 se o banco cair
{ "status": "degraded", "database": "unavailable" }
```

### Público

**GET `/config`** — sem autenticação. Devolve o `site.config.json` sem `presentes.listaInicial`.
```json
// 200 (resumido)
{
  "casal": { "pessoa1": "Ana", "pessoa2": "Pedro", "monograma": "A&P" },
  "evento": { "data": "2027-09-12T16:00:00-03:00", "cidade": "Brasília" },
  "tema": { "cores": { "primaria": "#24372e", "...": "..." }, "fontes": { "...": "..." } },
  "presentes": { "texto": "...", "valorLivre": { "ativo": true, "minimo": 10, "maximo": 50000 } }
}
```

**GET `/gifts`** — sem autenticação
```json
// 200
[ { "id": 1, "title": "Jogo de panelas", "description": "Para a gente cozinhar junto.", "price": 350, "icon": "pan" } ]
```

**POST `/pix/charges`** — sem autenticação. Envie `giftId` **ou** `amount`.
```json
// requisição (presente)
{ "giftId": 1 }
// requisição (valor livre)
{ "amount": 150 }

// 201
{
  "txid": "CAS4FD45DB666B43405C0",
  "payload": "00020126510014br.gov.bcb.pix0129casamento.anaepedro@email.com52040000530398654063...6304ABCD",
  "qrCode": "data:image/png;base64,iVBORw0KGgo...",
  "receiverName": "Ana Souza",
  "giftId": 1,
  "title": "Jogo de panelas",
  "amount": 350
}
// 400: valor fora dos limites / os dois campos enviados   404: presente inexistente ou oculto
```

**POST `/contributions`** — sem autenticação
```json
// requisição
{ "giftId": 1, "guestName": "Maria Silva", "message": "Felicidades!", "txid": "CAS4FD45DB666B43405C0" }

// 201 (resposta mínima, sem totais)
{ "id": 12, "status": "pending" }
```

**POST `/rsvps`** — sem autenticação
```json
// requisição
{ "name": "João Souza", "phone": "(61) 90000-0000", "attending": true, "adults": 2, "children": 1, "dietary": "Vegetariano", "notes": "" }

// 201 (nova) ou 200 (mesmo nome, atualizada)
{ "id": 5, "attending": true, "updated": false }
// 400: prazo encerrado, RSVP desativado ou quantidade acima de maxAdultos/maxCriancas
```

**POST `/messages`** — sem autenticação
```json
// requisição
{ "author": "Tia Lúcia", "body": "Que vocês sejam muito felizes!" }
// 201
{ "id": 3 }
```

### Autenticação

**POST `/auth/login`** — sem autenticação
```json
// requisição
{ "email": "casal@exemplo.com", "password": "troque-esta-senha" }

// 200
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2026-11-29T13:00:00.000Z",
  "user": { "id": 1, "name": "Ana e Pedro", "email": "casal@exemplo.com" }
}
// 401: { "error": "E-mail ou senha incorretos" }      429: muitas tentativas
```

**GET `/auth/me`** — autenticado
```json
// 200
{ "id": 1, "name": "Ana e Pedro", "email": "casal@exemplo.com", "createdAt": "2026-11-29T05:02:38.000Z" }
```

**PUT `/auth/password`** — autenticado
```json
// requisição
{ "currentPassword": "troque-esta-senha", "newPassword": "nova-senha-forte" }
// 204 sem corpo      400: { "error": "Senha atual incorreta" }
```

### Painel do casal (todas autenticadas)

**GET `/admin/dashboard`**
```json
// 200
{
  "gifts": { "confirmedAmount": 1250, "pendingAmount": 350, "confirmedCount": 4, "pendingCount": 1, "giftsChosen": 3 },
  "rsvp": { "guests": 42, "adults": 38, "children": 4, "attendingResponses": 20, "declined": 3, "withDietary": 5 },
  "messages": { "total": 7, "unread": 2 }
}
```

**GET `/admin/contributions?status=pending`**
```json
// 200
[
  {
    "id": 12, "giftId": 1, "giftTitle": "Jogo de panelas", "amount": 350,
    "guestName": "Maria Silva", "guestMessage": "Felicidades!", "txid": "CAS4FD45DB666B43405C0",
    "status": "pending", "createdAt": "2026-11-29T05:03:10.000Z", "confirmedAt": null
  }
]
```

**PATCH `/admin/contributions/:id`**
```json
// requisição
{ "status": "confirmed" }
// 200: a contribuição atualizada (confirmedAt preenchido)     404: não encontrada
```

**GET `/admin/gifts`**
```json
// 200
[ { "id": 1, "title": "Jogo de panelas", "description": "...", "price": 350, "icon": "pan", "active": true, "sortOrder": 0, "createdAt": "...", "updatedAt": "..." } ]
```

**POST `/admin/gifts`**
```json
// requisição
{ "title": "Jantar romântico", "description": "Na lua de mel.", "price": 250, "icon": "wine", "active": true }
// 201: o presente criado
```

**PATCH `/admin/gifts/:id`** — campos parciais
```json
// requisição
{ "price": 300, "active": false }
// 200: o presente atualizado     404: não encontrado
```

**DELETE `/admin/gifts/:id`** → `204` (avisos de Pix antigos continuam no histórico) ou `404`.

**GET `/admin/rsvps`**
```json
// 200
[ { "id": 5, "name": "João Souza", "phone": "(61) 90000-0000", "attending": true, "adults": 2, "children": 1, "dietary": "Vegetariano", "notes": null, "createdAt": "...", "updatedAt": "..." } ]
```

**GET `/admin/rsvps/export`** → `200 text/csv` (`confirmacoes.csv`, separador `;`, UTF-8 com BOM para o Excel).

**GET `/admin/messages`**
```json
// 200
[ { "id": 3, "author": "Tia Lúcia", "body": "Que vocês sejam muito felizes!", "read": false, "createdAt": "..." } ]
```

**PATCH `/admin/messages/:id`**
```json
// requisição
{ "read": true }
// 200: o recado atualizado
```

**DELETE `/admin/messages/:id`** → `204` ou `404`.

## Códigos de status

| Código | Quando |
|---|---|
| 200 / 201 / 204 | Sucesso (leitura / criação / sem corpo) |
| 400 | Dados inválidos (`details` lista os campos) ou regra de negócio (prazo, limites) |
| 401 | Sem token, token inválido/expirado ou login incorreto |
| 404 | Recurso ou rota não encontrada |
| 409 | Registro duplicado |
| 413 | Corpo da requisição acima de 50 KB |
| 429 | Limite de requisições atingido |
| 500 | Erro interno (detalhes só no log do container) |

## Testes

- `cd backend && npm test`: testes unitários do BR Code (CRC16 conferido com o exemplo do manual do Banco Central).
- `node scripts/smoke-test.mjs`: teste ponta a ponta contra os containers (ver README).
