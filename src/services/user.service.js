'use strict';

// Accès à la table `utilisateurs`.
// Propriétaire : Adam BAJIC. Les fonctions de lecture sont utilisées aussi par
// Valentin (mot de passe oublié) : signatures figées, voir README §7.

const pool = require('../db');

/**
 * TODO(Adam BAJIC) — Q1
 * Entrée  : email (any)
 * Sortie  : string — email sans espaces autour, en minuscules.
 * Rôle    : toute recherche/écriture d'email passe par ici (Paul.Martin@ = paul.martin@).
 * @param {string} email
 * @returns {string}
 */
function normaliserEmail(email) {
  // TODO(Adam BAJIC, Q1) : trim + toLowerCase, accepter null sans planter.
  void email;
}

/**
 * TODO(Adam BAJIC) — Q1, Q4, Q7
 * Entrée  : email (string brut)
 * Sortie  : Promise<object|null> — { id, prenom, nom, email, mot_de_passe_hash, cree_le }
 *           ou null si aucun compte.
 * Piège   : ne jamais exposer le hash au-delà des services.
 * @param {string} email
 * @returns {Promise<object|null>}
 */
async function trouverParEmail(email) {
  // TODO(Adam BAJIC, Q1) : SELECT ... WHERE email = $1 (email normalisé).
}

/**
 * TODO(Adam BAJIC) — Q6, Q8
 * Entrée  : id (number)
 * Sortie  : Promise<object|null> — { id, prenom, nom, email, cree_le }
 *           (sans le hash).
 * @param {number} id
 * @returns {Promise<object|null>}
 */
async function trouverParId(id) {
  // TODO(Adam BAJIC, Q6) : SELECT id, prenom, nom, email, cree_le FROM utilisateurs WHERE id = $1.
}

/**
 * TODO(Adam BAJIC) — Q2, Q4, Q5
 * Entrée  : { prenom, nom, email, motDePasseHash } (email déjà normalisé ou non)
 * Sortie  : Promise<object> — la ligne créée (id, prenom, nom, email, cree_le), sans hash.
 * Effet   : INSERT dans utilisateurs.
 * Erreur  : rejette une erreur PostgreSQL dont code === '23505' si l'email existe
 *           déjà (contrainte utilisateurs_email_unique). La route traduit en Q4.
 * Piège   : ne pas faire « SELECT puis INSERT » (course entre deux inscriptions) :
 *           laisser la contrainte UNIQUE trancher.
 * @param {{ prenom: string, nom: string, email: string, motDePasseHash: string }} donnees
 * @returns {Promise<object>}
 */
async function creerUtilisateur(donnees) {
  // TODO(Adam BAJIC, Q2/Q4/Q5) : INSERT ... RETURNING.
  void donnees;
}

/**
 * TODO(Adam BAJIC) — Q13, Q14, Q19 (appelée aussi par Valentin)
 * Entrée  : id (number), motDePasseHash (string)
 * Sortie  : Promise<boolean> — true si une ligne a été mise à jour.
 * Effet   : UPDATE utilisateurs SET mot_de_passe_hash = $2 WHERE id = $1.
 * @param {number} id
 * @param {string} motDePasseHash
 * @returns {Promise<boolean>}
 */
async function mettreAJourMotDePasse(id, motDePasseHash) {
  // TODO(Adam BAJIC, Q13) : UPDATE ... ; renvoyer rowCount === 1.
  void id;
  void motDePasseHash;
}

module.exports = {
  normaliserEmail,
  trouverParEmail,
  trouverParId,
  creerUtilisateur,
  mettreAJourMotDePasse,
};
