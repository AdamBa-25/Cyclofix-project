'use strict';

// Protection de l'outil du comptoir par la clé de configuration.
// Propriétaire : Valentin BEURET.

// L'implémentation utilisera `counterService.cleComptoirValide` (import à ajouter).

/**
 * TODO(Valentin BEURET) — Q18, Q21
 * Entrée  : en-tête X-Cle-Comptoir de la requête
 * Sortie  : middleware. Clé absente ou fausse : 401 JSON
 *           { "erreur": "Clé du comptoir invalide." } (message unique, pas de détail).
 *           Clé bonne : next().
 * Piège   : ne jamais accepter la clé en paramètre d'URL (elle finirait dans les
 *           journaux) ; ne pas révéler si la clé existe ; comparaison à temps
 *           constant via counterService.cleComptoirValide.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function exigerCleComptoir(req, res, next) {
  // TODO(Valentin BEURET, Q18) : implémentation à écrire.
  // NON IMPLÉMENTÉ : on répond 501 pour ne jamais laisser passer sans clé.
  void req;
  void next;
  res
    .status(501)
    .json({ erreur: 'À faire', detail: 'Contrôle de la clé du comptoir non implémenté.' });
}

/**
 * Petit utilitaire partagé : lit l'en-tête de la clé du comptoir.
 * (Facultatif ; à compléter si Valentin en a besoin.)
 * @param {import('express').Request} req
 * @returns {string|null}
 */
function lireCleComptoir(req) {
  const valeur = req.get('X-Cle-Comptoir');
  return typeof valeur === 'string' && valeur.length > 0 ? valeur : null;
}

module.exports = { exigerCleComptoir, lireCleComptoir };
