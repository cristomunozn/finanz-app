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
