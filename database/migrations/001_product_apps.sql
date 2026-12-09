-- Products: add software types (web app, SaaS, desktop app) and app details.
-- Run once on databases created before this change (fresh installs get it from schema.sql):
--   phpMyAdmin: select your database, then Import this file.
--   CLI:        mysql -u USER -p DB_NAME < database/migrations/001_product_apps.sql

ALTER TABLE products
  MODIFY type ENUM('ebook','template','solution','web_app','saas','desktop_app') NOT NULL DEFAULT 'template',
  ADD COLUMN tagline        VARCHAR(200) NULL AFTER title,
  ADD COLUMN app_url        VARCHAR(500) NULL AFTER category,
  ADD COLUMN demo_url       VARCHAR(500) NULL AFTER app_url,
  ADD COLUMN platforms      JSON NULL AFTER demo_url,
  ADD COLUMN version        VARCHAR(50) NULL AFTER platforms,
  ADD COLUMN pricing_model  ENUM('one_time','subscription','free','quote') NOT NULL DEFAULT 'one_time' AFTER currency,
  ADD COLUMN billing_period ENUM('month','year') NULL AFTER pricing_model,
  ADD COLUMN cta_label      VARCHAR(60) NULL AFTER billing_period,
  ADD COLUMN features       JSON NULL AFTER tags;
