# Site de Casamento 2 — versão animada

Versão imersiva do projeto base de sites de casamento da Big Dreams. Mantém tudo do projeto base
(lista de presentes com Pix, confirmação de presença, recados, área do casal, Docker e Vercel) e troca
a abertura e a história por animações que acontecem enquanto o convidado rola a página:

- **Abertura com envelope**: o lacre de cera se quebra, a aba abre, o convite sai do envelope e se
  expande até virar a capa do site, com os nomes, a data e a contagem regressiva.
- **Nossa história com bolo 3D**: cada andar do bolo cai e encaixa enquanto um momento da história do
  casal aparece ao lado; no fim, rosas de açúcar, alianças (uma com diamante) e brilho dourado no topo.
- **Seções com linguagem própria**: títulos que sobem palavra por palavra, raminhos desenhados como
  caneta, letreiros que deslizam entre as seções, locais em arcos com ilustrações, programação do dia
  com linha dourada que acompanha o scroll, cartões de presente com reflexo, recados num cartão de
  papel com lacre, galeria com polaroids e rodapé com os nomes em destaque.
- **Rolagem suave** (Lenis) sincronizada com as animações.

Como no projeto base, cada novo site é uma cópia deste repositório com **dois arquivos editados**:
`config/site.config.json` (conteúdo, visual e animações) e `.env` (senhas, chave Pix e portas).

## O que o site faz

**Parte pública (convidados)**
- Abertura animada com envelope, que vira a capa com nomes, data, cidade e contagem regressiva
- Nossa história contada com o bolo 3D; cerimônia e festa (locais, mapa, traje e cronograma)
- Confirmação de presença (adultos, crianças, restrição alimentar)
- Lista de presentes com **QR Code Pix com o valor embutido** + código copia e cola + valor livre
- Botão "Já fiz o Pix" para o convidado deixar nome e recado
- Informações úteis, envio de recados (privados) e galeria liberada após a data

**Área do casal (`/painel`, com login)**
- Valor arrecadado (confirmado e aguardando conferência)
- Presentes escolhidos, com nome e recado de quem enviou; confirmar/cancelar cada Pix
- Cadastro, edição e ocultação de presentes
- Confirmações de presença, com exportação em CSV para o buffet
- Recados dos convidados (marcar como lido, excluir)
- Troca de senha

A parte pública **nunca** mostra valores totais nem quem contribuiu.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 19 + Vite, React Router, CSS puro com variáveis (tema vem da configuração) |
| Animações | GSAP + ScrollTrigger, Lenis (rolagem suave), Three.js com React Three Fiber e Drei (bolo 3D) |
| Backend | Node.js 22 + Express 5, arquitetura MVC (models, services, controllers, routes) |
| Banco | PostgreSQL 16 |
| Autenticação | Senha com hash bcrypt + JWT (HS256) |
| Documentação da API | OpenAPI 3 + Swagger UI em `/api/docs` |
| Infra | Docker Compose: `db`, `backend` e `frontend` (Nginx) |

```
.
├── backend/              API Node (detalhes em docs/BACKEND.md)
├── frontend/             React + Nginx
├── config/
│   ├── site.config.json  ← tudo o que muda de um casal para outro
│   └── fotos/            ← fotos do casal (servidas em /media/...)
├── docs/BACKEND.md       documentação do backend
├── scripts/smoke-test.mjs teste do fluxo completo
├── docker-compose.yml
└── .env.example          ← modelo das variáveis de ambiente
```

## Subir no Docker

Pré-requisitos: Docker e Docker Compose (v2).

```bash
cp .env.example .env        # depois edite o .env (veja abaixo)
docker compose up -d --build
```

- Site: <http://localhost:8080> (porta definida em `WEB_PORT`)
- Área do casal: <http://localhost:8080/painel>
- Swagger: <http://localhost:8080/api/docs>

Na primeira subida, o backend cria as tabelas, o login do casal (a partir do `.env`) e
carrega a lista inicial de presentes da configuração. Acompanhe com:

```bash
docker compose ps           # os 3 serviços devem ficar "healthy"
docker compose logs -f backend
```

### Testar o fluxo completo

Com os containers rodando (requer Node 18+ na máquina):

```bash
node scripts/smoke-test.mjs
```

O script confere: site abrindo, lista de presentes, geração do QR Pix (presente e valor livre),
aviso "Já fiz o Pix", confirmação de presença, recado, bloqueio da área restrita sem login,
login do casal, painel (resumo, confirmar Pix, recados, CSV) e o Swagger.
Ele cria registros de teste ("Convidado Teste"); rode antes de entregar ao casal e depois
zere o banco com `docker compose down -v && docker compose up -d`.

### Comandos úteis

```bash
docker compose down            # para os containers (os dados ficam no volume)
docker compose down -v         # para e APAGA o banco (volume pgdata)
docker compose restart backend # recarrega o site.config.json
docker compose up -d --build   # aplica mudanças de código
docker compose exec db psql -U "$POSTGRES_USER" "$POSTGRES_DB"   # console do banco
```

Backup do banco:

```bash
docker compose exec -T db pg_dump -U casamento casamento > backup.sql
```

## Criar um site novo a partir deste projeto

1. **Copie o projeto** para uma pasta nova (sem `node_modules` e sem o `.env` antigo):
   ```bash
   cp -r site-casamento-2-animado Site_Casamento_JoaoEMaria
   cd Site_Casamento_JoaoEMaria
   rm -rf .git backend/node_modules frontend/node_modules frontend/dist .env
   git init
   ```
2. **Crie o `.env`** a partir do modelo e preencha:
   ```bash
   cp .env.example .env
   ```
   - `COMPOSE_PROJECT_NAME`: um nome único por casal (ex.: `casamento-joao-maria`)
   - `WEB_PORT`: uma porta livre, se houver outros sites na mesma máquina
   - `POSTGRES_PASSWORD`: senha nova, só letras e números
   - `JWT_SECRET`: gere com `openssl rand -hex 32`
   - `COUPLE_EMAIL` e `COUPLE_PASSWORD`: login do casal
   - `PIX_KEY`, `PIX_RECEIVER_NAME`, `PIX_CITY`: dados do Pix do casal
3. **Edite `config/site.config.json`** (veja a referência abaixo).
4. **Troque as fotos** em `config/fotos/` e aponte os caminhos na configuração
   (`/media/nome-do-arquivo.jpg`). Use JPG/WebP com até ~300 KB cada.
5. **Suba e teste:**
   ```bash
   docker compose up -d --build
   node scripts/smoke-test.mjs
   docker compose down -v && docker compose up -d   # limpa os dados de teste
   ```
6. **Teste o Pix de verdade**: gere um presente de valor baixo no site, pague com o celular e
   confira se o nome do titular e o valor aparecem certos no app do banco.

> A lista de presentes da configuração (`presentes.listaInicial`) só é carregada quando o banco
> está vazio. Depois disso, o casal gerencia os presentes pelo painel. Para recarregar da
> configuração, zere o banco com `docker compose down -v`.

### Referência do `config/site.config.json`

| Chave | O que define |
|---|---|
| `casal.pessoa1`, `casal.pessoa2`, `casal.monograma` | Nomes e iniciais (menu, rodapé, login) |
| `evento.data` | Data e hora com fuso, ex.: `2027-09-12T16:00:00-03:00` (usada na contagem) |
| `evento.cidade` | Cidade exibida na capa e no rodapé |
| `seo.titulo`, `seo.descricao` | Título da aba e descrição para buscadores/WhatsApp |
| `tema.cores` | `fundo`, `superficie`, `texto`, `textoSuave`, `primaria`, `sobrePrimaria`, `acento`, `linha` (hex) |
| `tema.fontes` | `titulos`, `texto`, `destaque` (o "&") e `googleFontsUrl` com as famílias usadas |
| `imagens.capa` | Imagem de fundo da capa |
| `textos.saudacao`, `textos.rodape` | Frase acima dos nomes e frase do rodapé |
| `historia[]` | `data`, `titulo`, `texto`, `foto` de cada momento (vazio = seção some) |
| `locais[]` | `tipo`, `nome`, `horario`, `endereco`, `mapaUrl`, `observacoes` |
| `traje` | `titulo` e `texto` do dress code (opcional) |
| `cronograma[]` | `hora` e `descricao` da programação do dia |
| `rsvp` | `ativo`, `prazo` (AAAA-MM-DD), `texto`, `maxAdultos`, `maxCriancas`, `restricoes[]` |
| `presentes.texto` | Texto da seção de presentes |
| `presentes.valorLivre` | `ativo`, `minimo`, `maximo` (em reais) |
| `presentes.listaInicial[]` | `titulo`, `descricao`, `valor` (reais), `icone` |
| `informacoes[]` | `titulo`, `texto`, `icone` (hospedagem, transporte etc.) |
| `recados` | `ativo` e `texto` |
| `galeria` | `liberadaEm` (AAAA-MM-DD), `texto`, `fotos[]` com `src` e `legenda` |
| `contato` | `nome` e `whatsapp` para dúvidas (opcional) |
| `imersivo.envelope` | `papel`, `papelInterno`, `lacre` (cores), `dica` (texto "role para abrir") e `textoCartao` |
| `imersivo.bolo` | `ativo`, `titulo`, `cobertura`, `fita` (padrão: cor de acento), `flores` e `final` (mensagem do topo) |

Ícones disponíveis: `gift`, `pan`, `wine`, `boat`, `home`, `cup`, `plane`, `heart`, `camera`,
`music`, `bed`, `car`, `scissors`, `chat`, `info`, `pin`, `clock`.
Para um ícone novo, adicione o desenho em `frontend/src/components/ui/Icon.jsx`.

Se a configuração tiver algum erro (campo faltando, data em formato errado, cor inválida), o
backend não sobe e o log mostra exatamente qual campo corrigir:
`docker compose logs backend`.

## Animações

### Abertura com envelope
`frontend/src/components/immersive/EnvelopeIntro.jsx` + `styles/immersive.css`.
A seção tem 420% da altura da tela; uma linha do tempo do GSAP ligada ao scroll (`ScrollTrigger`,
com `scrub`) conduz as etapas: lacre quebra → aba abre → convite sobe e envelope desce → convite se
expande e vira a capa. Tudo é CSS/SVG (sem imagens), então pesa pouco e muda de cor pela configuração.
O lacre mostra o monograma do casal. O menu fica escondido enquanto o envelope está na tela.

### Nossa história com bolo 3D
`CakeStory.jsx` (seção, textos e scroll) e `CakeScene.jsx` (cena 3D).
O bolo é montado só com geometria (andares, glacê, fita, pérolas, flores e alianças): não há arquivo
de modelo para baixar. Cada item de `historia` (até 4) vira um andar; o roteiro do scroll fica em
`cakeTimeline.js`. A câmera faz uma órbita lenta e se afasta no celular para o bolo caber na tela.

Desempenho e acessibilidade:
- o three.js só é baixado quando a seção está chegando (~270 KB gzip, separado do resto do site);
- o 3D pausa quando a seção sai da tela e reduz a resolução sozinho se o aparelho não sustentar a
  taxa de quadros (`PerformanceMonitor`);
- a rolagem suave vale para mouse e trackpad; no toque do celular a rolagem continua nativa;
- com "reduzir movimento" ativado no aparelho, ou sem WebGL, o site mostra a capa direto e a
  história em lista, sem animação;
- para desligar o bolo e usar a história clássica: `"imersivo": { "bolo": { "ativo": false } }`.

### Estilo das seções
`styles/premium.css` (carregado depois de `public.css`) concentra o visual desta versão: títulos com
máscara por palavra (`SectionHeading`), raminho `Sprig`, letreiro `Marquee`, linha do tempo da
programação (`Venues.jsx`), cartões de presente com inclinação no mouse (`useTilt`) e textura de papel.

## Como funciona o Pix

O QR Code é um **Pix estático** (BR Code do Banco Central) gerado pelo backend com a chave,
o nome e a cidade do `.env` e o valor do presente vindo do banco. O dinheiro cai direto na conta
do casal, sem intermediário e sem taxa.

O Pix estático não avisa automaticamente quem pagou. Por isso o convidado clica em
"Já fiz o Pix" e deixa o nome; o aviso entra como **pendente** no painel e o casal confirma
depois de conferir o extrato. Cada QR tem um identificador (`txid`, começa com `CAS`) que
alguns bancos mostram no comprovante.

## Desenvolvimento sem Docker (opcional)

```bash
# banco: suba só o Postgres e exponha a porta temporariamente, ou use um local
cd backend && npm install
DATABASE_URL=postgres://... SITE_CONFIG_PATH=../config/site.config.json \
JWT_SECRET=... COUPLE_EMAIL=... COUPLE_PASSWORD=... PIX_KEY=... PIX_RECEIVER_NAME=... PIX_CITY=... \
NODE_ENV=development npm run dev

cd frontend && npm install && npm run dev   # http://localhost:5173 (proxy de /api para :3000)
```

Testes unitários do backend (geração do Pix): `cd backend && npm test`.

## Deploy na Vercel

O repositório já vem pronto para a Vercel (`vercel.json` na raiz):

- o React é compilado e publicado como site estático (`frontend/dist`), com as fotos de `config/fotos` em `/media`;
- a API Express roda como função serverless em `api/index.js`, no mesmo domínio (`/api/...`);
- o banco fica fora da Vercel (Supabase, Neon ou outro Postgres). As tabelas são criadas sozinhas na primeira requisição.

Passo a passo para um casal novo:

1. **Banco**: crie um Postgres e um usuário só para o site. No Supabase, rode no SQL Editor
   (troque o nome e a senha):
   ```sql
   CREATE ROLE casamento_joao_maria LOGIN PASSWORD 'senha-longa-aleatoria';
   GRANT casamento_joao_maria TO postgres;
   CREATE SCHEMA casamento_joao_maria AUTHORIZATION casamento_joao_maria;
   ALTER ROLE casamento_joao_maria SET search_path = casamento_joao_maria;
   ```
   Assim cada casal fica num schema separado e vários sites podem dividir o mesmo projeto do Supabase.
2. **Projeto na Vercel**: importe o repositório do casal, com a raiz do projeto na raiz do repositório
   (o `vercel.json` já define instalação, build e saída).
3. **Variáveis de ambiente** (Settings → Environment Variables): as mesmas do `.env.example`, com:
   - `DATABASE_URL`: use o **Transaction pooler** do Supabase, porta **6543** (a Vercel não acessa o endereço
     direto, que é só IPv6, e o modo sessão esgota as conexões com funções serverless):
     `postgres://USUARIO.REF_DO_PROJETO:SENHA@aws-0-REGIAO.pooler.supabase.com:6543/postgres`
     (o host exato aparece em Supabase → Connect).
   - `DB_SSL=true`, `DB_POOL_MAX=2`, `SITE_CONFIG_PATH=config/site.config.json`
   - `JWT_SECRET`, `COUPLE_*` e `PIX_*` como no Docker.
4. **Deploy**: cada push na branch `main` publica sozinho.
5. Teste: `node scripts/smoke-test.mjs https://SEU-SITE.vercel.app EMAIL SENHA`

> O plano gratuito da Vercel (Hobby) é para uso pessoal e não comercial. Para sites vendidos a
> clientes, use o plano Pro ou hospede no Docker numa VPS.

## Publicação em servidor

Em produção, coloque o site atrás de HTTPS (Caddy, Traefik ou Nginx com Let's Encrypt
apontando para `WEB_PORT`) e aponte o domínio do casal para o servidor. O login do casal e
o JWT dependem de HTTPS para não trafegar em texto puro.
