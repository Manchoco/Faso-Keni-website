-- Schéma Faso Keni (source de vérité ; src/lib/schema.ts doit rester aligné)
CREATE TABLE IF NOT EXISTS admins (
  id            serial PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  session_version integer NOT NULL DEFAULT 1,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS news (
  id           serial PRIMARY KEY,
  slug         text NOT NULL UNIQUE,
  title        text NOT NULL,
  excerpt      text NOT NULL,
  body         text NOT NULL,
  cover_url    text,
  cover_alt    text,
  status       text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  published_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS news_published_idx ON news (status, published_at DESC);

CREATE TABLE IF NOT EXISTS volunteers (
  id           serial PRIMARY KEY,
  full_name    text NOT NULL,
  email        text,
  phone        text NOT NULL,
  city         text NOT NULL,
  domain       text NOT NULL,
  availability text NOT NULL,
  message      text,
  consent      boolean NOT NULL,
  status       text NOT NULL DEFAULT 'nouveau' CHECK (status IN ('nouveau','contacte','archive')),
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS volunteers_created_idx ON volunteers (created_at DESC);

CREATE TABLE IF NOT EXISTS rate_limits (
  key          text PRIMARY KEY,
  count        integer NOT NULL,
  window_start timestamptz NOT NULL
);
