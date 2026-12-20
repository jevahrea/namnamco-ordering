-- Created automatically on the first order; kept here for reference.
CREATE TABLE IF NOT EXISTS orders (
  id            SERIAL PRIMARY KEY,
  code          TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  phone         TEXT NOT NULL,
  address       TEXT NOT NULL,
  landmark      TEXT,
  delivery_date DATE NOT NULL,
  delivery_time TEXT NOT NULL,
  notes         TEXT,
  items         JSONB NOT NULL,      -- [{id, name, size, price, qty, subtotal}]
  total         INTEGER NOT NULL,    -- pesos
  status        TEXT NOT NULL DEFAULT 'reserved', -- reserved | confirmed | baking | ready | delivered | cancelled
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_delivery_date_idx ON orders (delivery_date);
