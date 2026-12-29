'use strict';

// Codes de réinitialisation de mot de passe.
// Propriétaire : Valentin BEURET.
// S'appuie sur user.service (lecture seule) et sera appelé par les routes
// /mot-de-passe-oublie et par l'outil du comptoir.

const crypto = require('node:crypto');
const pool = require('../db');
const userService = require('./user.service');

const DUREE_CODE_MINUTES = 15; // Q17
const ESSAIS_MAX = 5; // Q17 : nombre d'essais limité (valeur choisie, à documenter)

// Code ni utilisé, ni expiré, pour un compte qui n'a pas épuisé ses essais.
// Les essais s'additionnent sur les codes des 15 dernières minutes : redemander
// un code ne remet pas le compteur à zéro.
const SQL_CODE_UTILISABLE = `
  SELECT c.id, c.code, c.expire_le
    FROM codes_reinitialisation c
   WHERE c.utilisateur_id = $1
     AND c.utilise_le IS NULL
     AND c.expire_le > now()
     AND (SELECT COALESCE(SUM(r.essais), 0)
            FROM codes_reinitialisation r
           WHERE r.utilisateur_id = c.utilisateur_id
             AND r.cree_le > now() - make_interval(mins => $2)) < $3`;

/**
 * Q15 — Code à 6 chiffres, tiré avec un générateur cryptographique.
 * Les zéros de tête sont conservés (« 000123 » est un code valide).
 * @returns {string}
 */
function genererCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
}

/**
 * Marque comme utilisés tous les codes encore libres d'un compte.
 * `executeur` est le pool, ou le client d'une transaction en cours.
 */
async function annulerCodes(executeur, utilisateurId) {
  await executeur.query(
    `UPDATE codes_reinitialisation
        SET utilise_le = now()
      WHERE utilisateur_id = $1
        AND utilise_le IS NULL`,
    [utilisateurId]
  );
}

/**
 * Q17 — « L'ancien code ne marche plus ».
 * @param {number} utilisateurId
 * @returns {Promise<void>}
 */
async function invaliderCodesActifs(utilisateurId) {
  await annulerCodes(pool, utilisateurId);
}

/**
 * Q16, Q17 — Crée un code valable 15 minutes et annule le précédent.
 * Renvoie null si aucun compte n'a cet email : l'appelant ne doit pas le dire.
 * @param {string} email
 * @returns {Promise<{ code: string, expireLe: Date } | null>}
 */
async function creerCodeReinitialisation(email) {
  const utilisateur = await userService.trouverParEmail(email);
  if (!utilisateur) {
    return null;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Verrou sur le compte : deux demandes simultanées passent l'une après
    // l'autre. Sans lui, la seconde heurte l'index unique et renvoie une
    // erreur 500, qui révélerait que l'email est client.
    await client.query('SELECT id FROM utilisateurs WHERE id = $1 FOR UPDATE', [utilisateur.id]);
    await annulerCodes(client, utilisateur.id);

    const code = genererCode();
    const { rows } = await client.query(
      `INSERT INTO codes_reinitialisation (utilisateur_id, code, expire_le)
            VALUES ($1, $2, now() + make_interval(mins => $3))
         RETURNING expire_le`,
      [utilisateur.id, code, DUREE_CODE_MINUTES]
    );
    await client.query('COMMIT');
    return { code, expireLe: rows[0].expire_le };
  } catch (erreur) {
    await client.query('ROLLBACK').catch(() => {});
    throw erreur;
  } finally {
    client.release();
  }
}

/** Comparaison de deux codes à temps constant. */
function codesEgaux(attendu, recu) {
  const a = Buffer.from(attendu);
  const b = Buffer.from(String(recu));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Q17 — Vérifie un code. Faux, expiré, déjà utilisé ou trop d'essais donnent
 * exactement le même refus. Chaque code faux compte pour un essai.
 * @param {string} email
 * @param {string} code
 * @returns {Promise<{ ok: boolean, utilisateurId?: number, codeId?: number, raison?: string }>}
 */
async function verifierCodeReinitialisation(email, code) {
  const refus = { ok: false, raison: 'invalide' };
  const utilisateur = await userService.trouverParEmail(email);
  if (!utilisateur) {
    return refus;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Verrou sur le compte : des essais simultanés sont comptés un par un.
    await client.query('SELECT id FROM utilisateurs WHERE id = $1 FOR UPDATE', [utilisateur.id]);
    const { rows } = await client.query(SQL_CODE_UTILISABLE, [
      utilisateur.id,
      DUREE_CODE_MINUTES,
      ESSAIS_MAX,
    ]);
    const actif = rows[0];

    let resultat = refus;
    if (actif && codesEgaux(actif.code, code)) {
      resultat = { ok: true, utilisateurId: Number(utilisateur.id), codeId: Number(actif.id) };
    } else if (actif) {
      await client.query('UPDATE codes_reinitialisation SET essais = essais + 1 WHERE id = $1', [
        actif.id,
      ]);
    }
    // COMMIT aussi après un échec, sinon l'essai ne serait pas compté.
    await client.query('COMMIT');
    return resultat;
  } catch (erreur) {
    await client.query('ROLLBACK').catch(() => {});
    throw erreur;
  } finally {
    client.release();
  }
}

/**
 * Q17 — Un code ne sert qu'une fois.
 * @param {number} codeId
 * @returns {Promise<boolean>} false si le code venait déjà d'être utilisé
 */
async function consommerCode(codeId) {
  const resultat = await pool.query(
    `UPDATE codes_reinitialisation
        SET utilise_le = now()
      WHERE id = $1
        AND utilise_le IS NULL`,
    [codeId]
  );
  return resultat.rowCount === 1;
}

/**
 * Q18 — Code encore utilisable d'un client. Lecture seule, pour l'outil du
 * comptoir : il ne montre que des codes que le site acceptera.
 * @param {string} email
 * @returns {Promise<{ code: string, expireLe: Date } | null>}
 */
async function trouverCodeActif(email) {
  const utilisateur = await userService.trouverParEmail(email);
  if (!utilisateur) {
    return null;
  }
  const { rows } = await pool.query(SQL_CODE_UTILISABLE, [
    utilisateur.id,
    DUREE_CODE_MINUTES,
    ESSAIS_MAX,
  ]);
  return rows[0] ? { code: rows[0].code, expireLe: rows[0].expire_le } : null;
}

module.exports = {
  DUREE_CODE_MINUTES,
  ESSAIS_MAX,
  genererCode,
  invaliderCodesActifs,
  creerCodeReinitialisation,
  verifierCodeReinitialisation,
  consommerCode,
  trouverCodeActif,
};
