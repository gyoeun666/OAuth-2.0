-- migrate:up
ALTER TABLE users
  CHANGE COLUMN snsId sns_id VARCHAR(100) NULL,
  ADD COLUMN provider VARCHAR(20) NULL AFTER name,
  DROP COLUMN password,
  ADD UNIQUE KEY uq_users_provider_sns_id (provider, sns_id);

-- migrate:down
ALTER TABLE users
  DROP INDEX uq_users_provider_sns_id,
  DROP COLUMN provider,
  ADD COLUMN password VARCHAR(3000) NOT NULL DEFAULT '' AFTER email,
  CHANGE COLUMN sns_id snsId VARCHAR(100) NULL;
