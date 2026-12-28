'use strict';

// Protection CSRF des formulaires.
// Propriétaire : Adam BAJIC.
//
// Stratégie retenue (Q21 et README §5) :
//   1. cookie de session en SameSite=Lax (déjà configuré dans src/app.js) ;
//   2. vérification de l'origine sur chaque POST de formulaire.
//   3. les routes /api/* protégées par une clé ou par la session restent
//      utilisables depuis /api-docs : même origine, donc même contrôle.

/**
 * TODO(Adam BAJIC) — Q12, Q21 (protection transverse)
 * Entrée  : req (méthode POST/PUT/PATCH/DELETE), res, next
 * Sortie  : middleware. Si l'origine est acceptable : next().
 *           Sinon : réponse 403 avec un message neutre.
 * Règle   : accepter si l'en-tête Origin (ou à défaut Referer) désigne le même
 *           hôte que la requête ; refuser une origine absente sur un POST de
 *           formulaire ; ne pas se fier au seul en-tête (défense en profondeur
 *           avec SameSite=Lax).
 * Piège   : ne pas accepter « * » ni une origine fournie par l'attaquant ;
 *           Swagger UI envoie des requêtes de même origine, elles passent.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function verifierOrigine(req, res, next) {
  // TODO(Adam BAJIC, Q21) : contrôle NON IMPLÉMENTÉ pour l'instant.
  // Ce middleware n'est pas encore monté dans src/app.js (voir README §7).
  // Ne pas considérer cette protection comme acquise avant sa mise en œuvre.
  void res;
  next();
}

module.exports = { verifierOrigine };
