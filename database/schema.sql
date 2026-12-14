-- Esquema PostgreSQL. El backend lo aplica solo al arrancar (CREATE ... IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description VARCHAR(255)   NOT NULL,
  amount      NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  type        VARCHAR(10)    NOT NULL CHECK (type IN ('income', 'expense')),
  category    VARCHAR(100)   NOT NULL DEFAULT 'General',
  date        TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions (date DESC);

-- Metas de ahorro: el dinero "apartado" (saved) deja de contar como disponible para gastar.
CREATE TABLE IF NOT EXISTS goals (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(60)    NOT NULL,
  target      NUMERIC(14, 2) NOT NULL CHECK (target > 0),
  saved       NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (saved >= 0),
  icon        VARCHAR(40)    NOT NULL DEFAULT 'star',
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);
