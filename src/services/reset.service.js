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

/**
 * TODO(Valentin BEURET) — Q17
 * Entrée  : email (string), code (string saisi)
 * Sortie  : Promise<{ ok: true, utilisateurId: number, codeId: number }
 *                   | { ok: false, raison: 'invalide' }>
 * Règle   : refuse de façon IDENTIQUE un code faux, expiré, déjà utilisé ou
 *           dépassé en essais ; incrémente essais à chaque tentative ratée.
 * Piège   : comparer les codes à temps constant (crypto.timingSafeEqual) ;
 *           vérifier l'expiration côté serveur (expire_le > now()) ;
 *           ne jamais renvoyer lequel des cas s'applique à l'extérieur.
 * @param {string} email
 * @param {string} code
 * @returns {Promise<{ ok: boolean, utilisateurId?: number, codeId?: number }>}
 */
async function verifierCodeReinitialisation(email, code) {
  // TODO(Valentin BEURET, Q17) : SELECT ... FOR UPDATE puis contrôles.
  void email;
  void code;
}

/**
 * TODO(Valentin BEURET) — Q17
 * Entrée  : codeId (number)
 * Sortie  : Promise<void>
 * Effet   : marque le code comme utilisé (utilise_le = now()) après succès.
 * @param {number} codeId
 * @returns {Promise<void>}
 */
async function consommerCode(codeId) {
  // TODO(Valentin BEURET, Q17) : UPDATE ... SET utilise_le = now() WHERE id = $1 AND utilise_le IS NULL.
  void codeId;
}

/**
 * TODO(Valentin BEURET) — Q18
 * Entrée  : email (string)
 * Sortie  : Promise<{ code: string, expireLe: Date } | null> — dernier code
 *           encore utilisable (non utilisé et non expiré), ou null.
 * Rôle    : lecture seule, utilisée par l'outil du comptoir de Karim.
 * Piège   : ne jamais renvoyer autre chose que ce couple ; pas de hash, pas d'id.
 * @param {string} email
 * @returns {Promise<{ code: string, expireLe: Date } | null>}
 */
async function trouverCodeActif(email) {
  // TODO(Valentin BEURET, Q18) : SELECT c.code, c.expire_le ... ORDER BY c.cree_le DESC LIMIT 1.
  void email;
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
