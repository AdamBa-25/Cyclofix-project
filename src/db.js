'use strict';

// Accès PostgreSQL partagé (propriétaire : Adam BAJIC).
// Un seul pool de connexions pour toute l'application ; tout le monde importe ce module.

const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({ connectionString: config.databaseUrl });

pool.on('error', (erreur) => {
  console.error('[postgres] erreur inattendue sur un client inactif :', erreur.message);
});

/**
 * Vérifie que la base répond. Utilisé au démarrage du serveur et par `npm run db:init`.
 * @returns {Promise<boolean>} true si la base répond.
 */
async function verifierConnexion() {
  await pool.query('SELECT 1');
  return true;
}

module.exports = pool;
module.exports.verifierConnexion = verifierConnexion;
