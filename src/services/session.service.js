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
 * Q7, Q8, Q12 — Régénère l'identifiant de session (anti-fixation).
 * Le contenu utile (userId, retour) est recopié explicitement : Express vide la
 * session lors de la régénération et il ne faut PAS recopier le reste.
 * @param {import('express').Request} req
 * @returns {Promise<void>}
 */
function regenererSession(req) {
  return new Promise((resolve, reject) => {
    const session = req.session;
    const userId = session ? session.userId : undefined;
    const retour = session ? session.retour : undefined;

    req.session.regenerate((erreur) => {
      if (erreur) {
        reject(erreur);
        return;
      }
      if (userId !== undefined) {
        req.session.userId = userId;
      }
      if (retour !== undefined) {
        req.session.retour = retour;
      }
      resolve();
    });
  });
}

/**
 * Q12 — Détruit la session côté serveur (la ligne disparaît de la table).
 * Le cookie est effacé par la route (res.clearCookie), avec les mêmes attributs.
 * @param {import('express').Request} req
 * @returns {Promise<void>}
 */
function detruireSession(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) {
      resolve();
      return;
    }
    req.session.destroy((erreur) => {
      if (erreur) {
        reject(erreur);
        return;
      }
      resolve();
    });
  });
}

/**
 * Q14 — Ferme toutes les sessions d'un utilisateur SAUF la session courante.
 * @param {number} utilisateurId
 * @param {string} sidCourant req.sessionID
 * @returns {Promise<number>} nombre de sessions supprimées
 */
async function fermerAutresSessions(utilisateurId, sidCourant) {
  const resultat = await pool.query(
    `DELETE FROM "session"
      WHERE (sess ->> 'userId') = $1::text
        AND sid <> $2`,
    [String(utilisateurId), String(sidCourant)]
  );
  return resultat.rowCount;
}

/**
 * Q19 — Ferme toutes les sessions d'un utilisateur (y compris la session courante).
 * @param {number} utilisateurId
 * @returns {Promise<number>} nombre de sessions supprimées
 */
async function fermerToutesLesSessions(utilisateurId) {
  const resultat = await pool.query(
    `DELETE FROM "session"
      WHERE (sess ->> 'userId') = $1::text`,
    [String(utilisateurId)]
  );
  return resultat.rowCount;
}

/**
 * Q9, Q10 — Compte les sessions non expirées d'un utilisateur (tests croisés).
 * @param {number} utilisateurId
 * @returns {Promise<number>}
 */
async function compterSessionsActives(utilisateurId) {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS nombre
       FROM "session"
      WHERE (sess ->> 'userId') = $1::text
        AND expire > now()`,
    [String(utilisateurId)]
  );
  return rows[0].nombre;
}

module.exports = {
  regenererSession,
  detruireSession,
  fermerAutresSessions,
  fermerToutesLesSessions,
  compterSessionsActives,
};
