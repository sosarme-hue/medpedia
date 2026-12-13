-- Medpedia: tablas (MySQL / MariaDB en Hostinger). Fechas en UTC, texto 'Y-m-d H:i:s'.
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  pass_hash VARCHAR(255) NOT NULL,
  name VARCHAR(120) NOT NULL DEFAULT '',
  profile VARCHAR(20) NOT NULL DEFAULT 'estudiante',
  lang CHAR(2) NOT NULL DEFAULT 'es',
  verified_at CHAR(19) NULL,
  verify_hash CHAR(64) NULL,
  reset_hash CHAR(64) NULL,
  reset_expires CHAR(19) NULL,
  access_until CHAR(19) NULL,
  created_at CHAR(19) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  stripe_session VARCHAR(255) NOT NULL UNIQUE,
  user_id INT UNSIGNED NOT NULL,
  amount INT NOT NULL,
  currency CHAR(3) NOT NULL,
  granted_until CHAR(19) NOT NULL,
  created_at CHAR(19) NOT NULL,
  INDEX (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS attempts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  bank VARCHAR(40) NOT NULL,
  version VARCHAR(20) NOT NULL DEFAULT '',
  cat VARCHAR(40) NOT NULL,
  lvl VARCHAR(8) NOT NULL,
  lang CHAR(2) NOT NULL,
  items MEDIUMTEXT NOT NULL,
  answers MEDIUMTEXT NULL,
  score INT NULL,
  total INT NOT NULL,
  started_at CHAR(19) NOT NULL,
  finished_at CHAR(19) NULL,
  mailed_at CHAR(19) NULL,
  INDEX (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS throttle (
  k VARCHAR(255) NOT NULL,
  at CHAR(19) NOT NULL,
  INDEX (k, at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Analítica propia sin cookies: no guarda IP ni navegador, y vh es un resumen que cambia cada día (visitantes únicos del día).
CREATE TABLE IF NOT EXISTS stats (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  day CHAR(10) NOT NULL,
  ev VARCHAR(20) NOT NULL,
  path VARCHAR(120) NOT NULL DEFAULT '',
  src VARCHAR(80) NOT NULL DEFAULT '',
  lang CHAR(2) NOT NULL DEFAULT '',
  dev CHAR(1) NOT NULL DEFAULT '',
  vh CHAR(16) NOT NULL DEFAULT '',
  at CHAR(19) NOT NULL,
  INDEX (day, ev)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Correos del examen gratuito (con consentimiento expreso y confirmación por correo).
CREATE TABLE IF NOT EXISTS leads (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  lang CHAR(2) NOT NULL DEFAULT 'es',
  spec VARCHAR(40) NOT NULL DEFAULT '',
  score INT NULL,
  total INT NULL,
  src VARCHAR(80) NOT NULL DEFAULT '',
  consent_text VARCHAR(255) NOT NULL,
  consent_at CHAR(19) NOT NULL,
  confirm_hash CHAR(64) NULL,
  confirmed_at CHAR(19) NULL,
  unsub_token CHAR(48) NOT NULL,
  unsubscribed_at CHAR(19) NULL,
  created_at CHAR(19) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
