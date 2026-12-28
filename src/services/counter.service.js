'use strict';

// Outil du comptoir de Karim (Q18).
// Propriétaire : Valentin BEURET. Séparé de reset.service pour que la logique
// de la clé du comptoir ne se mélange pas à celle des codes.

const config = require('../config');
const resetService = require('./reset.service');

/**
 * TODO(Valentin BEURET) — Q18
 * Entrée  : cleFournie (string|null) — valeur de l'en-tête X-Cle-Comptoir
 * Sortie  : boolean — true si la clé correspond à config.cleComptoir.
 * Règle   : comparaison à temps constant (crypto.timingSafeEqual) après
 *           vérification que les deux chaînes ont la même longueur.
 * Piège   : la clé vient de la configuration (.env), JAMAIS du code, et ne doit
 *           jamais être renvoyée dans une réponse ni journalisée.
 * @param {string|null} cleFournie
 * @returns {boolean}
 */
function cleComptoirValide(cleFournie) {
  // TODO(Valentin BEURET, Q18) : implémentation à écrire.
  void cleFournie;
}

/**
 * TODO(Valentin BEURET) — Q18
 * Entrée  : email (string)
 * Sortie  : Promise<{ email: string, code: string, expireLe: Date } | null>
 * Rôle    : prépare la réponse JSON de /api/comptoir/code à partir du code actif.
 * Piège   : ne renvoyer ni identifiant interne ni hash ; normaliser l'email.
 * @param {string} email
 * @returns {Promise<{ email: string, code: string, expireLe: Date } | null>}
 */
async function lireCodePourComptoir(email) {
  // TODO(Valentin BEURET, Q18) : s'appuyer sur resetService.trouverCodeActif.
  void email;
}

module.exports = {
  cleComptoirValide,
  lireCodePourComptoir,
};
