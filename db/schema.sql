-- Schema para el blog personal estilo Instagram
-- Ejecutar: mysql -u root -p < db/schema.sql

CREATE DATABASE IF NOT EXISTS blog_personal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE blog_personal;

CREATE TABLE IF NOT EXISTS posts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  author      VARCHAR(80)   NOT NULL DEFAULT 'Anónimo',
  title       VARCHAR(140)  NOT NULL,
  body        TEXT          NOT NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_created_at (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
