'use strict';

// 404 et 500 (infrastructure, Adam BAJIC).

/**
 * Dernier middleware : aucune route n'a répondu.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
function pageIntrouvable(req, res) {
  res.status(404).render('layout', {
    contenu: 'erreur-404',
    titre: 'Page introuvable',
  });
}

/**
 * Gestionnaire d'erreurs (signature à 4 arguments obligatoire pour Express).
 * @param {Error} erreur
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function erreurServeur(erreur, req, res, next) {
  if (res.headersSent) {
    return next(erreur);
  }
  console.error('[erreur]', erreur);
  res.status(500).render('layout', {
    contenu: 'erreur-500',
    titre: 'Erreur du serveur',
  });
}

module.exports = { pageIntrouvable, erreurServeur };
