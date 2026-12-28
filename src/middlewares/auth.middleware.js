'use strict';

// Protection des pages et chargement de l'utilisateur courant.
// Propriétaire : Adam BAJIC.

const config = require('../config');
const userService = require('../services/user.service');
const sessionService = require('../services/session.service');

/**
 * Q8 — Une adresse de retour n'est acceptée que si elle est interne :
 * commence par « / » mais pas par « // » ni « /\ » (redirections ouvertes).
 * @param {unknown} adresse
 * @returns {boolean}
 */
function estAdresseInterne(adresse) {
  if (typeof adresse !== 'string' || adresse.length === 0 || adresse.length > 2048) {
    return false;
  }
  if (!adresse.startsWith('/')) {
    return false;
  }
  if (adresse.startsWith('//') || adresse.startsWith('/\\')) {
    return false;
  }
  if (/[\r\n]/.test(adresse)) {
    return false;
  }
  return true;
}

/**
 * Q6, Q8, Q20 — Alimente res.locals.utilisateur et req.utilisateur.
 * Si la session pointe vers un compte disparu, elle est détruite proprement.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function chargerUtilisateur(req, res, next) {
  res.locals.utilisateur = null;
  req.utilisateur = null;

  const userId = req.session ? req.session.userId : undefined;
  if (userId === undefined || userId === null) {
    return next();
  }

  try {
    const utilisateur = await userService.trouverParId(userId);
    if (!utilisateur) {
      // Session orpheline : le compte n'existe plus.
      await sessionService.detruireSession(req);
      res.clearCookie(config.session.nomCookie, { path: '/' });
      return next();
    }
    req.utilisateur = utilisateur;
    res.locals.utilisateur = utilisateur;
    return next();
  } catch (erreur) {
    return next(erreur);
  }
}

/**
 * Q8 — Protège une page : sans session valide, redirige vers /connexion en
 * mémorisant l'adresse demandée (interne uniquement).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function exigerConnexion(req, res, next) {
  // Une page protégée ne doit jamais être réaffichée par le cache après déconnexion (Q12).
  res.set('Cache-Control', 'no-store');

  if (req.session && req.session.userId !== undefined && req.utilisateur) {
    return next();
  }

  // Session absente ou orpheline : on mémorise la page demandée.
  if (
    req.session &&
    req.method === 'GET' &&
    estAdresseInterne(req.originalUrl) &&
    !req.originalUrl.startsWith('/connexion')
  ) {
    req.session.retour = req.originalUrl;
  }

  return res.redirect(302, '/connexion');
}

module.exports = { exigerConnexion, chargerUtilisateur, estAdresseInterne };
