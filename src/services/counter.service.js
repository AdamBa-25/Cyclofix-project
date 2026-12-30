'use strict';

// Outil du comptoir de Karim (Q18).
// Propriétaire : Valentin BEURET. Séparé de reset.service pour que la logique
// de la clé du comptoir ne se mélange pas à celle des codes.

const crypto = require('node:crypto');
const config = require('../config');
const resetService = require('./reset.service');
const { normaliserEmail } = require('./user.service');

/**
 * Q18 — Compare la clé reçue à celle de la configuration, à temps constant.
 * @param {string|null} cleFournie
 * @returns {boolean}
 */
function cleComptoirValide(cleFournie) {
  if (typeof cleFournie !== 'string') {
    return false;
  }
  const recue = Buffer.from(cleFournie);
  const attendue = Buffer.from(config.cleComptoir);
  // timingSafeEqual exige deux tampons de même taille (en octets).
  return recue.length === attendue.length && crypto.timingSafeEqual(recue, attendue);
}

/**
 * Q18 — Réponse de l'outil du comptoir : l'email, le code et son heure de fin,
 * rien d'autre.
 * @param {string} email
 * @returns {Promise<{ email: string, code: string, expireLe: Date } | null>}
 */
async function lireCodePourComptoir(email) {
  const emailNormalise = normaliserEmail(email);
  const actif = await resetService.trouverCodeActif(emailNormalise);
  return actif ? { email: emailNormalise, ...actif } : null;
}

module.exports = {
  cleComptoirValide,
  lireCodePourComptoir,
};
