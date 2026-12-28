'use strict';

// Accès à la table `utilisateurs`.
// Propriétaire : Adam BAJIC. Les fonctions de lecture sont utilisées aussi par
// Valentin (mot de passe oublié) : signatures figées, voir README §7.

const pool = require('../db');

/**
 * Q1 — Normalise un email : sans espaces autour, en minuscules.
 * Accepte null/undefined sans planter (renvoie alors une chaîne vide).
 * @param {string} email
 * @returns {string}
 */
function normaliserEmail(email) {
  if (typeof email !== 'string') {
    return '';
  }
  return email.trim().toLowerCase();
}

/**
 * Q1, Q4, Q7 — Cherche un compte par email (insensible à la casse).
 * @param {string} email
 * @returns {Promise<object|null>} ligne complète AVEC mot_de_passe_hash, ou null
 */
async function trouverParEmail(email) {
  const emailNormalise = normaliserEmail(email);
  if (emailNormalise === '') {
    return null;
  }
  const { rows } = await pool.query(
    `SELECT id, prenom, nom, email, mot_de_passe_hash, cree_le
       FROM utilisateurs
      WHERE email = $1`,
    [emailNormalise]
  );
  return rows[0] || null;
}

/**
 * Q6, Q8 — Cherche un compte par identifiant, SANS le hash (usage : session).
 * @param {number} id
 * @returns {Promise<object|null>} { id, prenom, nom, email, cree_le } ou null
 */
async function trouverParId(id) {
  if (id === null || id === undefined || Number.isNaN(Number(id))) {
    return null;
  }
  const { rows } = await pool.query(
    `SELECT id, prenom, nom, email, cree_le
       FROM utilisateurs
      WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Q2, Q4, Q5 — Crée un compte. Laisse la contrainte UNIQUE trancher les doublons
 * (pas de SELECT préalable : deux inscriptions simultanées resteraient possibles).
 * @param {{ prenom: string, nom: string, email: string, motDePasseHash: string }} donnees
 * @returns {Promise<object>} { id, prenom, nom, email, cree_le }
 * @throws erreur PostgreSQL code '23505' si l'email existe déjà
 */
async function creerUtilisateur({ prenom, nom, email, motDePasseHash }) {
  const { rows } = await pool.query(
    `INSERT INTO utilisateurs (prenom, nom, email, mot_de_passe_hash)
          VALUES ($1, $2, $3, $4)
       RETURNING id, prenom, nom, email, cree_le`,
    [prenom, nom, normaliserEmail(email), motDePasseHash]
  );
  return rows[0];
}

/**
 * Q13, Q14, Q19 — Remplace le hash du mot de passe d'un compte.
 * @param {number} id
 * @param {string} motDePasseHash
 * @returns {Promise<boolean>} true si une ligne a été mise à jour
 */
async function mettreAJourMotDePasse(id, motDePasseHash) {
  const resultat = await pool.query(
    `UPDATE utilisateurs
        SET mot_de_passe_hash = $2
      WHERE id = $1`,
    [id, motDePasseHash]
  );
  return resultat.rowCount === 1;
}

module.exports = {
  normaliserEmail,
  trouverParEmail,
  trouverParId,
  creerUtilisateur,
  mettreAJourMotDePasse,
};
