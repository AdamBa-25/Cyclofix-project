-- Cyclo'Fix — schéma de la base (PostgreSQL 14+)
-- Ce fichier est appliqué par `npm run db:init`.
-- Il est idempotent : on peut le relancer sans casser une base existante.

-- ---------------------------------------------------------------------------
-- Table `utilisateurs` — propriétaire : Adam BAJIC
-- Q1 : l'email est l'identifiant, insensible à la casse (stocké en minuscules).
-- Q3 : seul le HASH bcrypt est stocké, jamais le mot de passe en clair.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS utilisateurs (
  id                 BIGSERIAL PRIMARY KEY,
  prenom             TEXT        NOT NULL,
  nom                TEXT        NOT NULL,
  email              TEXT        NOT NULL,
  mot_de_passe_hash  TEXT        NOT NULL,
  cree_le            TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Ceinture et bretelles : le service normalise déjà l'email en minuscules.
  CONSTRAINT utilisateurs_email_en_minuscules CHECK (email = lower(email)),

  -- Q1 / Q4 : un email = un seul compte.
  CONSTRAINT utilisateurs_email_unique UNIQUE (email)
);

-- ---------------------------------------------------------------------------
-- Table `session` — propriétaire : Adam BAJIC
-- Table attendue par connect-pg-simple (nom exact : "session").
-- Q10/Q11 : les connexions vivent en base, plusieurs appareils possibles,
-- rien ne se perd si le serveur redémarre.
-- Le contenu JSON de la session contient au minimum `userId` (voir README §7).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "session" (
  "sid"    VARCHAR   NOT NULL COLLATE "default",
  "sess"   JSON      NOT NULL,
  "expire" TIMESTAMP(6) NOT NULL,
  CONSTRAINT "session_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE
);

CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");

-- Permet de retrouver toutes les sessions d'un utilisateur
-- (fermeture des autres sessions, Q14, et de toutes les sessions, Q19).
CREATE INDEX IF NOT EXISTS "IDX_session_utilisateur"
  ON "session" ((sess ->> 'userId'));

-- ---------------------------------------------------------------------------
-- Table `codes_reinitialisation` — propriétaire : Valentin BEURET
-- Q15 à Q18 : code à 6 chiffres, 15 minutes, usage unique, nombre d'essais limité.
--
-- Le code est stocké EN CLAIR volontairement : Karim doit pouvoir le lire
-- depuis l'outil du comptoir (Q18). Il expire en 15 minutes, ne sert qu'une
-- fois et un seul code non utilisé peut exister par client.
-- Ne JAMAIS réutiliser cette table pour un secret durable.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS codes_reinitialisation (
  id              BIGSERIAL   PRIMARY KEY,
  utilisateur_id  BIGINT      NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  code            TEXT        NOT NULL,
  expire_le       TIMESTAMPTZ NOT NULL,
  utilise_le      TIMESTAMPTZ,
  essais          INTEGER     NOT NULL DEFAULT 0,
  cree_le         TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT codes_code_six_chiffres CHECK (code ~ '^[0-9]{6}$'),
  CONSTRAINT codes_essais_positifs CHECK (essais >= 0)
);

-- Au plus UN code utilisable à la fois par client.
-- Pour en créer un nouveau : marquer l'ancien comme utilisé (utilise_le = now())
-- dans la même transaction, puis insérer.
CREATE UNIQUE INDEX IF NOT EXISTS "IDX_codes_un_seul_actif"
  ON codes_reinitialisation (utilisateur_id)
  WHERE utilise_le IS NULL;

CREATE INDEX IF NOT EXISTS "IDX_codes_utilisateur_date"
  ON codes_reinitialisation (utilisateur_id, cree_le DESC);
