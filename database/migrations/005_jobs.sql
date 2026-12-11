-- Job vacancies, managed in Admin -> Vacancies and shown on the Home page and /careers.
-- Run once on databases created before this change (fresh installs get it from schema.sql):
--   phpMyAdmin: select your database, then Import this file.

CREATE TABLE jobs (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(160) NOT NULL,
  team             VARCHAR(120) NULL,            -- e.g. "Analytics", "Training", "VizNerd"
  location         VARCHAR(120) NULL,            -- e.g. "Port Harcourt"; blank for fully remote
  work_mode        ENUM('remote','hybrid','onsite') NOT NULL DEFAULT 'remote',
  employment_type  ENUM('full_time','part_time','contract','internship') NOT NULL DEFAULT 'full_time',
  salary           VARCHAR(120) NULL,            -- free text, e.g. "Competitive" or a range
  summary          VARCHAR(500) NULL,            -- one or two lines shown on cards
  responsibilities TEXT NULL,                    -- one item per line
  requirements     TEXT NULL,                    -- one item per line
  apply_email      VARCHAR(190) NULL,            -- applications go here, or to apply_url
  apply_url        VARCHAR(500) NULL,
  closing_date     DATE NULL,                    -- hidden from the site after this date; NULL = open until unpublished
  sort_order       INT NOT NULL DEFAULT 0,       -- lower shows first
  published        TINYINT(1) NOT NULL DEFAULT 1,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_jobs_pub (published, closing_date, sort_order)
) ENGINE=InnoDB;
