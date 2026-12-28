'use strict';

// Applique db/schema.sql sur la base indiquée par DATABASE_URL (propriétaire : Adam BAJIC).
// Usage : npm run db:init

require('dotenv').config({ quiet: true });

const fs = require('node:fs');
const path = require('node:path');
const { Client } = require('pg');

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL est absente. Copiez .env.example en .env puis renseignez la connexion PostgreSQL."
    );
  }

  const fichier = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(fichier, 'utf8');

  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await client.query(sql);
    console.log('Schéma appliqué : tables utilisateurs, session, codes_reinitialisation.');
  } finally {
    await client.end();
  }
}

main().catch((erreur) => {
  console.error('Échec de db:init —', erreur.message);
  console.error('Vérifiez DATABASE_URL et que PostgreSQL est démarré (README §2).');
  process.exit(1);
});
