'use strict';

// Documentation OpenAPI des routes d'Adam BAJIC.
// Chaque route y figure, y compris celles qui répondent encore 501.

const reponsesCommunes = {
  501: {
    description: 'Route non implémentée (squelette) : renvoie le texte « À faire ».',
    content: { 'text/plain': { schema: { type: 'string', example: 'À faire' } } },
  },
  500: { description: 'Erreur interne du serveur.' },
};

const paths = {
  '/': {
    get: {
      tags: ['Pages'],
      summary: 'Page d’accueil',
      description: 'Q20 — page publique du site. Rendue par le serveur avec EJS.',
      responses: {
        200: { description: 'Page HTML d’accueil.', content: { 'text/html': {} } },
        ...reponsesCommunes,
      },
    },
  },

  '/inscription': {
    get: {
      tags: ['Comptes (Adam)'],
      summary: 'Formulaire de création de compte',
      description: 'Q2, Q20 — affiche le formulaire d’inscription.',
      responses: {
        200: { description: 'Page HTML du formulaire.', content: { 'text/html': {} } },
        ...reponsesCommunes,
      },
    },
    post: {
      tags: ['Comptes (Adam)'],
      summary: 'Créer un compte',
      description:
        'Q1 à Q5 — prénom, nom, email et mot de passe obligatoires ; mot de passe ' +
        'saisi deux fois ; 10 caractères dont 1 chiffre ; email insensible à la casse ; ' +
        'le compte est créé et le client est connecté automatiquement.',
      requestBody: {
        required: true,
        content: {
          'application/x-www-form-urlencoded': {
            schema: {
              type: 'object',
              required: ['prenom', 'nom', 'email', 'motDePasse', 'confirmationMotDePasse'],
              properties: {
                prenom: { type: 'string', example: 'Paul' },
                nom: { type: 'string', example: 'Martin' },
                email: { type: 'string', format: 'email', example: 'paul.martin@example.fr' },
                motDePasse: { type: 'string', example: 'MotDePasse1' },
                confirmationMotDePasse: { type: 'string', example: 'MotDePasse1' },
              },
            },
          },
        },
      },
      responses: {
        302: { description: 'Compte créé, redirection vers /espace (session ouverte).' },
        400: { description: 'Champs invalides : formulaire réaffiché avec les valeurs (hors mots de passe).' },
        409: {
          description: 'Email déjà utilisé.',
          content: {
            'text/html': { example: 'Un compte existe déjà avec cet email.' },
          },
        },
        ...reponsesCommunes,
      },
    },
  },

  '/connexion': {
    get: {
      tags: ['Comptes (Adam)'],
      summary: 'Formulaire de connexion',
      description: 'Q7, Q8, Q20 — affiche le formulaire ; peut porter un message neutre.',
      responses: {
        200: { description: 'Page HTML du formulaire.', content: { 'text/html': {} } },
        ...reponsesCommunes,
      },
    },
    post: {
      tags: ['Comptes (Adam)'],
      summary: 'Se connecter',
      description:
        'Q7 à Q10 — message unique en cas d’échec, temps de réponse constant, ' +
        'régénération de la session, redirection vers la page demandée.',
      requestBody: {
        required: true,
        content: {
          'application/x-www-form-urlencoded': {
            schema: {
              type: 'object',
              required: ['email', 'motDePasse'],
              properties: {
                email: { type: 'string', format: 'email', example: 'paul.martin@example.fr' },
                motDePasse: { type: 'string', example: 'MotDePasse1' },
              },
            },
          },
        },
      },
      responses: {
        302: { description: 'Connexion réussie, redirection vers /espace ou vers la page demandée.' },
        401: {
          description: 'Échec, sans préciser si l’email existe.',
          content: {
            'text/html': { example: 'Email ou mot de passe incorrect.' },
          },
        },
        ...reponsesCommunes,
      },
    },
  },

  '/deconnexion': {
    post: {
      tags: ['Comptes (Adam)'],
      summary: 'Se déconnecter',
      description:
        'Q12 — détruit la session en base, efface le cookie et redirige vers /connexion ' +
        'avec « Vous êtes déconnecté ».',
      responses: {
        302: { description: 'Session détruite, redirection vers /connexion.' },
        ...reponsesCommunes,
      },
    },
  },

  '/espace': {
    get: {
      tags: ['Comptes (Adam)'],
      summary: 'Espace client',
      description:
        'Q6, Q8 — page protégée : prénom, nom, email, date de création du compte, ' +
        'lien de changement de mot de passe et bouton de déconnexion.',
      security: [{ sessionCookie: [] }],
      responses: {
        200: { description: 'Page HTML de l’espace client.', content: { 'text/html': {} } },
        302: { description: 'Non connecté : redirection vers /connexion (retour mémorisé).' },
        ...reponsesCommunes,
      },
    },
  },
};

module.exports = { paths };
