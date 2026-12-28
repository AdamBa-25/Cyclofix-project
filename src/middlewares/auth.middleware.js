'use strict';

// Protection des pages et chargement de l'utilisateur courant.
// Propriétaire : Adam BAJIC.

/**
 * TODO(Adam BAJIC) — Q8
 * Entrée  : req, res, next
 * Sortie  : rien (middleware). Si req.session.userId est absent : redirige vers
 *           /connexion en mémorisant l'adresse demandée dans la session
 *           (req.session.retour = adresse interne uniquement).
 * Si connecté : charge l'utilisateur et le pose dans res.locals.utilisateur + req.utilisateur.
 * Piège   : n'accepter que les chemins commençant par « / » et pas « // » ni
 *           « /\ » (open redirect) ; si l'utilisateur n'existe plus en base,
 *           détruire la session et rediriger.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function exigerConnexion(req, res, next) {
  // TODO(Adam BAJIC, Q8) : à implémenter. En attendant, cette protection refuse
  // tout accès (aucune page protégée ne peut être ouverte par erreur).
  void next;
  res.status(501).type('text/plain; charset=utf-8').send('À faire');
}

/**
 * TODO(Adam BAJIC) — Q6, Q20
 * Entrée  : req, res, next
 * Sortie  : middleware qui alimente res.locals.utilisateur (null si non connecté)
 *           pour que le menu et l'espace client sachent qui est connecté.
 * Piège   : ne jamais mettre le hash ni l'id de session dans les locals.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function chargerUtilisateur(req, res, next) {
  // TODO(Adam BAJIC, Q6/Q20) : à implémenter, puis monter ce middleware dans src/app.js.
  res.locals.utilisateur = null;
  next();
}

module.exports = { exigerConnexion, chargerUtilisateur };
