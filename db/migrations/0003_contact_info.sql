-- Contact details shown on the public Contact page, edited in /dashboard/account.
-- Single-row table: id is always 1.

CREATE TABLE IF NOT EXISTS contact_info (
  id          smallint    PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  email       text,
  instagram   text,
  linkedin    text,
  github      text,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

INSERT INTO contact_info (id, email, instagram, linkedin, github)
VALUES (1, 'makmal316@gmail.com', 'maakmall', 'maakmall', 'maakmall')
ON CONFLICT (id) DO NOTHING;

DROP TRIGGER IF EXISTS contact_info_set_updated_at ON contact_info;
CREATE TRIGGER contact_info_set_updated_at
  BEFORE UPDATE ON contact_info
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
