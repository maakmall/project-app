-- Messages sent from the public Contact page, read in /dashboard/messages.

CREATE TABLE IF NOT EXISTS messages (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL,
  email       citext      NOT NULL,
  body        text        NOT NULL,
  ip_address  text,
  user_agent  text,
  read_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS messages_created_at_idx ON messages (created_at DESC);
CREATE INDEX IF NOT EXISTS messages_unread_idx     ON messages (created_at DESC) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS messages_ip_idx         ON messages (ip_address, created_at DESC);
