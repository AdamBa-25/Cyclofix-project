'use strict';

// Protection de l'outil du comptoir par la clé de configuration.
// Propriétaire : Valentin BEURET.

const counterService = require('../services/counter.service');

/**
 * Q18, Q21 — Exige l'en-tête X-Cle-Comptoir. La clé n'est jamais lue dans
 * l'adresse (elle finirait dans les journaux).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function exigerCleComptoir(req, res, next) {
  if (!counterService.cleComptoirValide(lireCleComptoir(req))) {
    return res.status(401).json({ erreur: 'Clé du comptoir invalide.' });
  }
  return next();
}

/**
 * Lit l'en-tête de la clé du comptoir.
 * @param {import('express').Request} req
 * @returns {string|null}
 */
function lireCleComptoir(req) {
  const valeur = req.get('X-Cle-Comptoir');
  return typeof valeur === 'string' && valeur.length > 0 ? valeur : null;
}

module.exports = { exigerCleComptoir, lireCleComptoir };
