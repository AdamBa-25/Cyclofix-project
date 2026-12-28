'use strict';

// Jeu de données d'exemple (Q23).
// Usage : npm run db:seed
//
// Deux comptes clients de démonstration, avec des mots de passe connus et
// documentés dans le README §4. Le script est idempotent : le relancer ne crée
// pas de doublons (ON CONFLICT (email) DO NOTHING).
//
// Aucune donnée réelle : ce sont des comptes fictifs, et les mots de passe ne
// sont stockés qu'en hash bcrypt dans la base.

require('dotenv').config({ quiet: true });

const pool = require('../src/db');
const { hacherMotDePasse } = require('../src/services/password.service');

const COMPTES = [
  {
    prenom: 'Paul',
    nom: 'Martin',
    email: 'paul.martin@example.fr',
    motDePasse: 'MotDePasse1',
  },
  {
    prenom: 'Claire',
    nom: 'Dubois',
    email: 'claire.dubois@example.fr',
    motDePasse: 'MotDePasse2',
  },
];

async function main() {
  for (const compte of COMPTES) {
    const motDePasseHash = await hacherMotDePasse(compte.motDePasse);
    const resultat = await pool.query(
      `INSERT INTO utilisateurs (prenom, nom, email, mot_de_passe_hash)
            VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [compte.prenom, compte.nom, compte.email, motDePasseHash]
    );

    if (resultat.rowCount === 1) {
      console.log(`[seed] compte créé   : ${compte.email} (mot de passe : ${compte.motDePasse})`);
    } else {
      console.log(`[seed] déjà présent  : ${compte.email} (mot de passe inchangé)`);
    }
  }

  const { rows } = await pool.query('SELECT count(*)::int AS nombre FROM utilisateurs');
  console.log(`[seed] ${rows[0].nombre} compte(s) au total dans la table utilisateurs.`);
}

main()
  .catch((erreur) => {
    console.error('Échec de db:seed —', erreur.message);
    console.error('Vérifiez DATABASE_URL et que les tables existent (npm run db:init).');
    process.exitCode = 1;
  })
  .finally(() => pool.end());
