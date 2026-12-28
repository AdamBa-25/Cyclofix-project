'use strict';

// Cycle de vie des sessions en base (connect-pg-simple).
// Propriétaire : Adam BAJIC.
// Valentin UTILISE fermerAutresSessions() et fermerToutesLesSessions() :
// signatures figées, voir README §7.

const pool = require('../db');

// Contenu minimal de toute session connectée : req.session.userId = <id utilisateurs>.
// Connect-pg-simple stocke l'objet de session tel quel dans "session"."sess" (json),
// donc userId est accessible via sess ->> 'userId'.

/**
 * TODO(Adam BAJIC) — Q7, Q8, Q12
 * Entrée  : req (objet requête Express, avec req.session déjà initialisée)
 * Sortie  : Promise<void> — résolue quand la nouvelle session est prête.
 * Effet   : régénère l'identifiant de session (anti-fixation) en conservant
 *           l'utilisateur à reconnecter (à recopier explicitement après
 *           régénération, puisqu'Express vide la session).
 * Piège   : ne PAS copier tout l'ancien contenu ; uniquement userId.
 * @param {import('express').Request} req
 * @returns {Promise<void>}
 */
async function regenererSession(req) {
  // TODO(Adam BAJIC, Q7/Q8) : req.session.regenerate(...) promisifié.
  void req;
}

/**
 * TODO(Adam BAJIC) — Q12
 * Entrée  : req
 * Sortie  : Promise<void> — session détruite côté serveur (ligne supprimée),
 *           cookie effacé par la route.
 * Piège   : req.session.destroy() seul ne suffit pas si on oublie d'effacer le
 *           cookie ; prévoir aussi res.clearCookie(config.session.nomCookie).
 * @param {import('express').Request} req
 * @returns {Promise<void>}
 */
async function detruireSession(req) {
  // TODO(Adam BAJIC, Q12) : req.session.destroy(...) promisifié.
  void req;
}

/**
 * TODO(Adam BAJIC) — Q14 (appelée par Valentin)
 * Entrée  : utilisateurId (number), sidCourant (string, req.sessionID)
 * Sortie  : Promise<number> — nombre de sessions supprimées.
 * Effet   : DELETE FROM "session" WHERE (sess->>'userId') = $1 AND sid <> $2.
 * Piège   : comparer userId en texte ($1::text), ne jamais supprimer la session
 *           courante (l'utilisateur doit rester connecté sur son appareil).
 * @param {number} utilisateurId
 * @param {string} sidCourant
 * @returns {Promise<number>}
 */
async function fermerAutresSessions(utilisateurId, sidCourant) {
  // TODO(Adam BAJIC, Q14) : DELETE ... ; renvoyer rowCount.
  void utilisateurId;
  void sidCourant;
}

/**
 * TODO(Adam BAJIC) — Q19 (appelée par Valentin)
 * Entrée  : utilisateurId (number)
 * Sortie  : Promise<number> — nombre de sessions supprimées.
 * Effet   : DELETE FROM "session" WHERE (sess->>'userId') = $1.
 * @param {number} utilisateurId
 * @returns {Promise<number>}
 */
async function fermerToutesLesSessions(utilisateurId) {
  // TODO(Adam BAJIC, Q19) : DELETE ... ; renvoyer rowCount.
  void utilisateurId;
}

/**
 * TODO(Adam BAJIC) — Q9, Q10 (utile aux tests croisés)
 * Entrée  : utilisateurId (number)
 * Sortie  : Promise<number> — nombre de sessions non expirées de cet utilisateur.
 * Effet   : SELECT count(*) FROM "session" WHERE (sess->>'userId') = $1 AND expire > now().
 * @param {number} utilisateurId
 * @returns {Promise<number>}
 */
async function compterSessionsActives(utilisateurId) {
  // TODO(Adam BAJIC, Q9/Q10) : SELECT count(*) ...
  void utilisateurId;
}

module.exports = {
  regenererSession,
  detruireSession,
  fermerAutresSessions,
  fermerToutesLesSessions,
  compterSessionsActives,
};
