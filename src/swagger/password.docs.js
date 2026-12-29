'use strict';

// Documentation OpenAPI des routes de Valentin BEURET.
// Toutes les adresses qui reçoivent ou renvoient des données figurent ici,
// y compris l'outil du comptoir (Q18, Q21).

const reponsesCommunes = {
  500: { description: 'Erreur interne du serveur.' },
};

const paths = {
  '/mot-de-passe': {
    get: {
      tags: ['Mots de passe (Valentin)'],
      summary: 'Formulaire de changement de mot de passe',
      description: 'Q13, Q20 — réservé aux clients connectés.',
      security: [{ sessionCookie: [] }],
      parameters: [
        {
          in: 'query',
          name: 'change',
          required: false,
          schema: { type: 'string', enum: ['1'] },
          description: 'Affiche la confirmation après un changement réussi.',
        },
      ],
      responses: {
        200: { description: 'Page HTML du formulaire.', content: { 'text/html': {} } },
        302: { description: 'Non connecté : redirection vers /connexion.' },
        ...reponsesCommunes,
      },
    },
    post: {
      tags: ['Mots de passe (Valentin)'],
      summary: 'Changer son mot de passe',
      description:
        'Q13, Q14 — mot de passe actuel + nouveau mot de passe deux fois ; mêmes règles ' +
        'qu’à l’inscription ; ferme toutes les autres sessions et garde la session courante.',
      security: [{ sessionCookie: [] }],
      requestBody: {
        required: true,
        content: {
          'application/x-www-form-urlencoded': {
            schema: {
              type: 'object',
              required: ['motDePasseActuel', 'nouveauMotDePasse', 'confirmationNouveauMotDePasse'],
              properties: {
                motDePasseActuel: { type: 'string', example: 'MotDePasse1' },
                nouveauMotDePasse: { type: 'string', example: 'NouveauMotDePasse2' },
                confirmationNouveauMotDePasse: { type: 'string', example: 'NouveauMotDePasse2' },
              },
            },
          },
        },
      },
      responses: {
        403: { description: 'Origine de la requête absente ou étrangère (protection CSRF).' },
        302: {
          description:
            'Mot de passe changé : redirection vers /mot-de-passe?change=1. ' +
            'Non connecté : redirection vers /connexion.',
        },
        400: { description: 'Mot de passe actuel faux ou nouveau mot de passe non conforme.' },
        ...reponsesCommunes,
      },
    },
  },

  '/mot-de-passe-oublie': {
    get: {
      tags: ['Mots de passe (Valentin)'],
      summary: 'Demander un code de réinitialisation',
      description: 'Q15, Q16, Q20 — saisie de l’email.',
      responses: {
        200: { description: 'Page HTML du formulaire.', content: { 'text/html': {} } },
        500: reponsesCommunes[500],
      },
    },
    post: {
      tags: ['Mots de passe (Valentin)'],
      summary: 'Créer un code pour un email',
      description:
        'Q15, Q16 — même réponse et même comportement que le compte existe ou non : ' +
        '« Si un compte existe avec cet email, un code a été créé. ' +
        'Appelez-nous au 03 84 00 00 00. »',
      requestBody: {
        required: true,
        content: {
          'application/x-www-form-urlencoded': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: {
                email: { type: 'string', format: 'email', example: 'paul.martin@example.fr' },
              },
            },
          },
        },
      },
      responses: {
        403: { description: 'Origine de la requête absente ou étrangère (protection CSRF).' },
        302: { description: 'Redirection vers /mot-de-passe-oublie/code, quel que soit le compte.' },
        400: { description: 'Email absent ou mal formé.' },
        500: reponsesCommunes[500],
      },
    },
  },

  '/mot-de-passe-oublie/code': {
    get: {
      tags: ['Mots de passe (Valentin)'],
      summary: 'Saisir le code et le nouveau mot de passe',
      description: 'Q17, Q18, Q19, Q20.',
      parameters: [
        {
          name: 'demande',
          in: 'query',
          required: false,
          description: '1 après une demande de code : affiche le message de confirmation.',
          schema: { type: 'string', enum: ['1'] },
        },
      ],
      responses: {
        200: { description: 'Page HTML du formulaire.', content: { 'text/html': {} } },
        500: reponsesCommunes[500],
      },
    },
    post: {
      tags: ['Mots de passe (Valentin)'],
      summary: 'Réinitialiser le mot de passe avec le code',
      description:
        'Q17, Q19 — refus identique pour un code faux, expiré, déjà utilisé ou trop ' +
        'd’essais ; nombre d’essais limité ; en cas de succès, toutes les sessions sont ' +
        'fermées et le client revient sur /connexion sans être connecté.',
      requestBody: {
        required: true,
        content: {
          'application/x-www-form-urlencoded': {
            schema: {
              type: 'object',
              required: ['email', 'code', 'nouveauMotDePasse', 'confirmationNouveauMotDePasse'],
              properties: {
                email: { type: 'string', format: 'email', example: 'paul.martin@example.fr' },
                code: { type: 'string', pattern: '^[0-9]{6}$', example: '123456' },
                nouveauMotDePasse: { type: 'string', example: 'NouveauMotDePasse2' },
                confirmationNouveauMotDePasse: { type: 'string', example: 'NouveauMotDePasse2' },
              },
            },
          },
        },
      },
      responses: {
        403: { description: 'Origine de la requête absente ou étrangère (protection CSRF).' },
        302: { description: 'Mot de passe changé : redirection vers /connexion.' },
        400: { description: 'Code refusé (sans préciser pourquoi) ou nouveau mot de passe non conforme.' },
        500: reponsesCommunes[500],
      },
    },
  },

  '/api/comptoir/code': {
    get: {
      tags: ['Outil du comptoir (Valentin)'],
      summary: 'Lire le code de réinitialisation d’un client',
      description:
        'Q18, Q21 — outil de Karim. La clé du comptoir vient de la configuration du ' +
        'serveur (CLE_COMPTOIR dans .env), jamais du code. Utilisable depuis Swagger UI ' +
        'avec le bouton Authorize (schéma cleComptoir).',
      security: [{ cleComptoir: [] }],
      parameters: [
        {
          name: 'email',
          in: 'query',
          required: true,
          description: 'Email du client (insensible à la casse).',
          schema: { type: 'string', format: 'email', example: 'paul.martin@example.fr' },
        },
      ],
      responses: {
        200: {
          description: 'Code actif et heure de fin de validité.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'code', 'expireLe'],
                properties: {
                  email: { type: 'string', example: 'paul.martin@example.fr' },
                  code: { type: 'string', pattern: '^[0-9]{6}$', example: '123456' },
                  expireLe: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-12-28T14:35:00.000Z',
                  },
                },
              },
            },
          },
        },
        400: { description: 'Email absent ou mal formé.' },
        401: {
          description: 'Clé du comptoir absente ou invalide.',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { erreur: { type: 'string' } } },
              example: { erreur: 'Clé du comptoir invalide.' },
            },
          },
        },
        404: {
          description: 'Aucun code actif pour cet email.',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { erreur: { type: 'string' } } },
              example: { erreur: 'Aucun code actif pour cet email.' },
            },
          },
        },
        500: reponsesCommunes[500],
      },
    },
  },
};

module.exports = { paths };
