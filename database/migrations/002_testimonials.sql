-- Client testimonials, managed in Admin -> Testimonials.
-- Run once on databases created before this change (fresh installs get it from schema.sql + seed.sql):
--   phpMyAdmin: select your database, then Import this file.

CREATE TABLE testimonials (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  role        VARCHAR(120) NULL,        -- e.g. "Operations Lead"
  company     VARCHAR(120) NULL,
  quote       TEXT NOT NULL,
  rating      DECIMAL(2,1) NULL,        -- 1.0 to 5.0; NULL = no stars shown
  sort_order  INT NOT NULL DEFAULT 0,   -- lower shows first
  published   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_testimonials_pub (published, sort_order)
) ENGINE=InnoDB;

INSERT INTO testimonials (name, role, quote, rating, sort_order, published) VALUES
  ('Cynthia M.', 'Operations Lead', 'Their dashboards gave us the confidence to make quick, informed decisions. Growth followed fast.', 4.5, 1, 1),
  ('Samuel K.', 'Finance Manager', 'The training was practical and patient. Our team now reports in Power BI with real confidence.', 4.5, 2, 1),
  ('Grace T.', 'SME Owner', 'Scattered data became one clear picture — we cut costs and improved efficiency within weeks.', 4.5, 3, 1),
  ('Fatima O.', 'Managing Director', 'Seamless delivery, exactly as promised — on time and with outstanding professionalism.', 4.5, 4, 1);
