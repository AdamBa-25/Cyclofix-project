'use strict';

// Configuration générale de Swagger / OpenAPI (propriétaire : Valentin BEURET, Q21).
// Les chemins sont fournis par deux fichiers séparés, un par responsable :
//   - auth.docs.js     (Adam BAJIC)
//   - password.docs.js (Valentin BEURET)
// Ajouter une route = ajouter son entrée dans SON fichier de documentation.

const authDocs = require('./auth.docs');
const passwordDocs = require('./password.docs');

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Cyclo’Fix — API des comptes clients',
    version: '0.1.0',
    description:
      'Documentation des adresses du serveur. Les routes de comptes d’Adam sont ' +
      'implémentées ; celles de Valentin (mots de passe, outil du comptoir) répondent ' +
      'encore 501 « À faire ». Les contrats décrits ici sont l’objectif à implémenter ' +
      '(cahier des charges + questionnaire Q1 à Q23).',
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Développement local' },
  ],
  tags: [
    { name: 'Pages', description: 'Pages HTML rendues par le serveur.' },
    { name: 'Comptes (Adam)', description: 'Inscription, connexion, déconnexion, espace client.' },
    { name: 'Mots de passe (Valentin)', description: 'Changement et réinitialisation.' },
    { name: 'Outil du comptoir (Valentin)', description: 'Accès protégé par la clé du comptoir.' },
  ],
  paths: {
    ...authDocs.paths,
    ...passwordDocs.paths,
  },
  components: {
    securitySchemes: {
      sessionCookie: {
        type: 'apiKey',
        in: 'cookie',
        name: 'cyclofix.sid',
        description:
          'Cookie de session (HttpOnly, SameSite=Lax, 2 heures). Se connecter d’abord via /connexion.',
      },
      cleComptoir: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Cle-Comptoir',
        description:
          'Clé du comptoir de Karim, fournie par la configuration du serveur (CLE_COMPTOIR). ' +
          'Cliquer sur Authorize pour la saisir.',
      },
    },
  },
};

module.exports = openapi;
