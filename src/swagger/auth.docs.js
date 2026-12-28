'use strict';

// Documentation OpenAPI des routes d'Adam BAJIC.
// Chaque route implémentée y figure avec ses entrées, ses réponses et ses codes
// d'erreur (Q21). Les routes encore en 501 sont documentées comme telles.

const pageHtml = { 'text/html': {} };

const erreur500 = { description: 'Erreur interne du serveur.' };

const erreur403 = {
  description:
    'Requête refusée par la protection CSRF : origine absente ou étrangère (Q21).',
  content: pageHtml,
};

const formulaire = (schema) => ({
  required: true,
  content: { 'application/x-www-form-urlencoded': { schema } },
});

const paths = {
  '/': {
    get: {
      tags: ['Pages'],
      summary: 'Page d’accueil',
      description:
        'Q20 — page publique rendue par le serveur (EJS). Les boutons s’adaptent à ' +
        'l’état de connexion : « Mon compte » connecté, « Se connecter » / ' +
        '« Créer un compte » déconnecté.',
      responses: {
        200: { description: 'Page HTML d’accueil.', content: pageHtml },
        500: erreur500,
      },
    },
  },

  '/inscription': {
    get: {
      tags: ['Comptes (Adam)'],
      summary: 'Formulaire de création de compte',
      description: 'Q2, Q20 — affiche le formulaire d’inscription vide.',
      responses: {
        200: { description: 'Page HTML du formulaire.', content: pageHtml },
        500: erreur500,
      },
    },
    post: {
      tags: ['Comptes (Adam)'],
      summary: 'Créer un compte',
      description:
        'Q1 à Q5 — prénom, nom, email et mot de passe obligatoires ; mot de passe ' +
        'saisi deux fois ; 10 caractères dont 1 chiffre ; email insensible à la casse ; ' +
        'le compte est créé et le client est connecté automatiquement.',
      requestBody: formulaire({
        type: 'object',
        required: ['prenom', 'nom', 'email', 'motDePasse', 'confirmationMotDePasse'],
        properties: {
          prenom: { type: 'string', example: 'Paul' },
          nom: { type: 'string', example: 'Martin' },
          email: { type: 'string', format: 'email', example: 'paul.martin@example.fr' },
          motDePasse: { type: 'string', example: 'MotDePasse1' },
          confirmationMotDePasse: { type: 'string', example: 'MotDePasse1' },
        },
      }),
      responses: {
        302: { description: 'Compte créé, redirection vers /espace (session ouverte).' },
        400: {
          description:
            'Champs invalides : formulaire réaffiché en 400 avec prénom, nom et email ' +
            'conservés (jamais les mots de passe), et un message par champ.',
          content: pageHtml,
        },
        409: {
          description: 'Email déjà utilisé (contrainte UNIQUE).',
          content: {
            'text/html': {
              example: '<p class="erreur">Un compte existe déjà avec cet email.</p>',
            },
          },
        },
        403: erreur403,
        500: erreur500,
      },
    },
  },

  '/connexion': {
    get: {
      tags: ['Comptes (Adam)'],
      summary: 'Formulaire de connexion',
      description:
        'Q7, Q8, Q20 — affiche le formulaire. Les messages « Vous êtes déconnecté » et ' +
        '« Mot de passe changé, connectez-vous. » arrivent par les paramètres ' +
        '`deconnecte=1` et `motDePasseChange=1` (la session est déjà détruite).',
      parameters: [
        {
          name: 'deconnecte',
          in: 'query',
          required: false,
          schema: { type: 'string', enum: ['1'] },
          description: 'Affiche « Vous êtes déconnecté ».',
        },
        {
          name: 'motDePasseChange',
          in: 'query',
          required: false,
          schema: { type: 'string', enum: ['1'] },
          description: 'Affiche « Mot de passe changé, connectez-vous. ».',
        },
      ],
      responses: {
        200: { description: 'Page HTML du formulaire.', content: pageHtml },
        500: erreur500,
      },
    },
    post: {
      tags: ['Comptes (Adam)'],
      summary: 'Se connecter',
      description:
        'Q7 à Q10 — message unique en cas d’échec, temps de réponse comparable que ' +
        'l’email existe ou non, régénération de la session (anti-fixation), redirection ' +
        'vers la page demandée (interne uniquement) ou /espace.',
      requestBody: formulaire({
        type: 'object',
        required: ['email', 'motDePasse'],
        properties: {
          email: { type: 'string', format: 'email', example: 'paul.martin@example.fr' },
          motDePasse: { type: 'string', example: 'MotDePasse1' },
        },
      }),
      responses: {
        302: {
          description:
            'Connexion réussie : redirection vers /espace ou vers l’adresse interne ' +
            'demandée avant la connexion.',
        },
        401: {
          description: 'Échec, sans préciser si l’email existe.',
          content: {
            'text/html': { example: '<p class="erreur">Email ou mot de passe incorrect.</p>' },
          },
        },
        403: erreur403,
        500: erreur500,
      },
    },
  },

  '/deconnexion': {
    post: {
      tags: ['Comptes (Adam)'],
      summary: 'Se déconnecter',
      description:
        'Q12 — détruit la session en base, efface le cookie `cyclofix.sid` et redirige ' +
        'vers /connexion?deconnecte=1. La réponse et les pages protégées sont en ' +
        '`Cache-Control: no-store`.',
      responses: {
        302: { description: 'Session détruite, redirection vers /connexion?deconnecte=1.' },
        403: erreur403,
        500: erreur500,
      },
    },
  },

  '/espace': {
    get: {
      tags: ['Comptes (Adam)'],
      summary: 'Espace client',
      description:
        'Q6, Q8 — page protégée : prénom, nom, email et date de création du compte ' +
        '(format français, fuseau Europe/Paris), lien de changement de mot de passe et ' +
        'bouton de déconnexion. Réponse en `Cache-Control: no-store`.',
      security: [{ sessionCookie: [] }],
      responses: {
        200: { description: 'Page HTML de l’espace client.', content: pageHtml },
        302: {
          description:
            'Non connecté : redirection vers /connexion, l’adresse demandée est ' +
            'mémorisée en session pour y revenir après connexion.',
        },
        500: erreur500,
      },
    },
  },
};

module.exports = { paths };
