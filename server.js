'use strict';

// Point d'entrée du serveur (propriétaire : Adam BAJIC).
// Usage : npm start (ou npm run dev avec rechargement automatique).

const app = require('./src/app');
const config = require('./src/config');
const pool = require('./src/db');

async function demarrer() {
  try {
    await pool.verifierConnexion();
    console.log('[postgres] connexion établie.');
  } catch (erreur) {
    // On démarre quand même pour que /api-docs reste consultable, mais on prévient clairement.
    console.warn('[postgres] base injoignable :', erreur.message);
    console.warn('[postgres] vérifiez DATABASE_URL et que PostgreSQL est démarré (README §2).');
  }

  const serveur = app.listen(config.port, () => {
    console.log(`Cyclo’Fix — serveur démarré sur http://localhost:${config.port}`);
    console.log(`Documentation : http://localhost:${config.port}/api-docs`);
    console.log('Partie comptes (Adam) : opérationnelle. Pages de mot de passe : 501 « À faire ».');
  });

  const arreter = () => {
    serveur.close(() => {
      pool.end().finally(() => process.exit(0));
    });
  };
  process.on('SIGINT', arreter);
  process.on('SIGTERM', arreter);
}

demarrer();
