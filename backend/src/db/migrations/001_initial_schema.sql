-- Esquema inicial do site de casamento.
-- Valores monetários são guardados em centavos (INTEGER) para evitar erros de arredondamento.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gifts (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(120) NOT NULL,
  description VARCHAR(300) NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  icon        VARCHAR(40) NOT NULL DEFAULT 'gift',
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TYPE contribution_status AS ENUM ('pending', 'confirmed', 'cancelled');

CREATE TABLE IF NOT EXISTS contributions (
  id            SERIAL PRIMARY KEY,
  gift_id       INTEGER REFERENCES gifts(id) ON DELETE SET NULL,
  gift_title    VARCHAR(120) NOT NULL,
  amount_cents  INTEGER NOT NULL CHECK (amount_cents > 0),
  guest_name    VARCHAR(120) NOT NULL,
  guest_message VARCHAR(500),
  txid          VARCHAR(25),
  status        contribution_status NOT NULL DEFAULT 'pending',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_contributions_status ON contributions (status);
CREATE INDEX IF NOT EXISTS idx_contributions_gift ON contributions (gift_id);

CREATE TABLE IF NOT EXISTS rsvps (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  phone      VARCHAR(30),
  attending  BOOLEAN NOT NULL,
  adults     SMALLINT NOT NULL DEFAULT 0 CHECK (adults >= 0),
  children   SMALLINT NOT NULL DEFAULT 0 CHECK (children >= 0),
  dietary    VARCHAR(120),
  notes      VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Uma confirmação por nome: reenviar o formulário atualiza a resposta.
CREATE UNIQUE INDEX IF NOT EXISTS uq_rsvps_name ON rsvps (LOWER(name));

CREATE TABLE IF NOT EXISTS messages (
  id         SERIAL PRIMARY KEY,
  author     VARCHAR(120) NOT NULL,
  body       VARCHAR(600) NOT NULL,
  read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
