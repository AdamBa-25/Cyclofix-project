'use strict';

// Jeu de données d'exemple — NON ÉCRIT (à faire par Adam BAJIC).
// Usage prévu : npm run db:seed

// TODO(Adam BAJIC) — Q23
// Entrée  : DATABASE_URL dans .env, tables déjà créées (npm run db:init).
// Sortie  : deux comptes clients d'exemple en base, avec des mots de passe connus
//           et documentés dans le README §4 ; le script doit pouvoir être relancé
//           sans créer de doublons (ON CONFLICT (email) DO NOTHING).
// Étapes  :
//   1. importer le pool depuis ../src/db.js ;
//   2. importer hacherMotDePasse depuis ../src/services/password.service.js ;
//   3. insérer deux utilisateurs avec des emails en MINUSCULES ;
//   4. afficher un récapitulatif et fermer le pool.
// Pièges  :
//   - ne jamais écrire un mot de passe en clair en base ;
//   - ne pas mettre de vrai secret dans ce fichier (uniquement des comptes de démo) ;
//   - les mots de passe d'exemple doivent respecter Q3 (10 caractères, 1 chiffre).

console.log('TODO(Adam BAJIC, Q23) : db/seed.js est vide. Aucun compte créé.');
console.log('Voir README §4 (comptes d’exemple) et le TODO en tête de db/seed.js.');
