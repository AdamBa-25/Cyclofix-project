'use strict';

// Configuration générale du serveur (propriétaire : Adam BAJIC).
// Toutes les valeurs sensibles viennent de l'environnement (.env), jamais du code.

require('dotenv').config({ quiet: true });

/**
 * Lit une variable d'environnement obligatoire.
 * Stoppe le démarrage avec un message explicite si elle est absente.
 * @param {string} nom
 * @returns {string}
 */
function obligatoire(nom) {
  const valeur = process.env[nom];
  if (!valeur || valeur.trim() === '') {
    throw new Error(
      `Variable d'environnement manquante : ${nom}. ` +
        'Copiez .env.example en .env puis complétez les valeurs.'
    );
  }
  return valeur;
}

const DUREE_SESSION_MS = 2 * 60 * 60 * 1000; // 2 heures, non prolongées (Q9)

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  databaseUrl: obligatoire('DATABASE_URL'),
  sessionSecret: obligatoire('SESSION_SECRET'),
  cleComptoir: obligatoire('CLE_COMPTOIR'),

  session: {
    nomCookie: 'cyclofix.sid',
    table: 'session',
    dureeMs: DUREE_SESSION_MS,
  },
};

config.estEnProduction = config.env === 'production';

module.exports = config;
