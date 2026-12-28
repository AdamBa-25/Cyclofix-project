'use strict';

// Routes des comptes : inscription, connexion, déconnexion.
// Propriétaire : Adam BAJIC.

const express = require('express');
const config = require('../config');
const userService = require('../services/user.service');
const sessionService = require('../services/session.service');
const {
  validerMotDePasse,
  hacherMotDePasse,
  verifierMotDePasse,
  hashFactice,
} = require('../services/password.service');
const { estAdresseInterne } = require('../middlewares/auth.middleware');

const router = express.Router();

// Validation simple côté serveur (le navigateur valide aussi, mais on ne s'y fie pas).
const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MESSAGE_CONNEXION_REFUSEE = 'Email ou mot de passe incorrect.';

function rendreInscription(res, statut, valeurs, erreurs) {
  return res.status(statut).render('layout', {
    contenu: 'inscription',
    titre: 'Créer un compte',
    valeurs,
    erreurs,
  });
}

function rendreConnexion(res, statut, valeurs, erreurs, message = null) {
  return res.status(statut).render('layout', {
    contenu: 'connexion',
    titre: 'Se connecter',
    valeurs,
    erreurs,
    message,
  });
}

/**
 * Q2, Q20 — Formulaire de création de compte.
 */
router.get('/inscription', (req, res) => {
  return rendreInscription(res, 200, {}, {});
});

/**
 * Q1 à Q5 — Création du compte, puis connexion automatique.
 */
router.post('/inscription', async (req, res, next) => {
  try {
    const prenom = String(req.body.prenom ?? '').trim();
    const nom = String(req.body.nom ?? '').trim();
    const email = userService.normaliserEmail(req.body.email);
    const motDePasse = typeof req.body.motDePasse === 'string' ? req.body.motDePasse : '';
    const confirmation =
      typeof req.body.confirmationMotDePasse === 'string'
        ? req.body.confirmationMotDePasse
        : '';

    const erreurs = {};

    if (prenom === '') {
      erreurs.prenom = 'Le prénom est obligatoire.';
    }
    if (nom === '') {
      erreurs.nom = 'Le nom est obligatoire.';
    }
    if (email === '') {
      erreurs.email = 'L’email est obligatoire.';
    } else if (!FORMAT_EMAIL.test(email)) {
      erreurs.email = 'L’email n’a pas un format valide.';
    }

    const validationMotDePasse = validerMotDePasse(motDePasse);
    if (!validationMotDePasse.valide) {
      erreurs.motDePasse = validationMotDePasse.message;
    }

    if (confirmation === '') {
      erreurs.confirmationMotDePasse = 'La confirmation du mot de passe est obligatoire.';
    } else if (motDePasse !== confirmation) {
      erreurs.confirmationMotDePasse = 'Les deux mots de passe ne correspondent pas.';
    }

    // On conserve prénom, nom et email — jamais les mots de passe.
    const valeurs = { prenom, nom, email };

    if (Object.keys(erreurs).length > 0) {
      return rendreInscription(res, 400, valeurs, erreurs);
    }

    const motDePasseHash = await hacherMotDePasse(motDePasse);

    let utilisateur;
    try {
      utilisateur = await userService.creerUtilisateur({
        prenom,
        nom,
        email,
        motDePasseHash,
      });
    } catch (erreur) {
      // Q4 : doublon détecté par la contrainte UNIQUE (code PostgreSQL 23505).
      if (erreur && erreur.code === '23505') {
        return rendreInscription(res, 409, valeurs, {
          global: 'Un compte existe déjà avec cet email.',
        });
      }
      throw erreur;
    }

    // Q5 : connexion automatique après inscription.
    await sessionService.regenererSession(req);
    req.session.userId = utilisateur.id;
    return res.redirect(302, '/espace');
  } catch (erreur) {
    return next(erreur);
  }
});

/**
 * Q7, Q8, Q20 — Formulaire de connexion.
 * Les messages de déconnexion / de mot de passe changé passent par un paramètre
 * d'URL, car la session qui les porterait est déjà détruite à ce moment-là.
 */
router.get('/connexion', (req, res) => {
  let message = null;
  if (req.query.deconnecte === '1') {
    message = 'Vous êtes déconnecté';
  } else if (req.query.motDePasseChange === '1') {
    message = 'Mot de passe changé, connectez-vous.';
  }
  return rendreConnexion(res, 200, {}, {}, message);
});

/**
 * Q7 à Q10 — Connexion : message unique et temps comparable en cas d'échec.
 */
router.post('/connexion', async (req, res, next) => {
  try {
    const email = userService.normaliserEmail(req.body.email);
    const motDePasse = typeof req.body.motDePasse === 'string' ? req.body.motDePasse : '';

    if (email === '' || motDePasse === '') {
      return rendreConnexion(res, 401, { email }, { global: MESSAGE_CONNEXION_REFUSEE });
    }

    const utilisateur = await userService.trouverParEmail(email);

    // Q7 : toujours appeler bcrypt, même si le compte n'existe pas (hash leurre).
    const hash = utilisateur ? utilisateur.mot_de_passe_hash : hashFactice();
    const motDePasseValide = await verifierMotDePasse(motDePasse, hash);

    if (!utilisateur || !motDePasseValide) {
      return rendreConnexion(res, 401, { email }, { global: MESSAGE_CONNEXION_REFUSEE });
    }

    // Q8 : adresse interne mémorisée avant la régénération de la session.
    const retour = req.session ? req.session.retour : undefined;

    // Anti-fixation : nouvel identifiant de session, puis pose de userId.
    await sessionService.regenererSession(req);
    req.session.userId = utilisateur.id;

    const destination = estAdresseInterne(retour) ? retour : '/espace';
    return res.redirect(302, destination);
  } catch (erreur) {
    return next(erreur);
  }
});

/**
 * Q12 — Déconnexion : session détruite en base, cookie effacé, retour à /connexion.
 */
router.post('/deconnexion', async (req, res, next) => {
  try {
    await sessionService.detruireSession(req);
    res.clearCookie(config.session.nomCookie, { path: '/' });
    res.set('Cache-Control', 'no-store');
    return res.redirect(302, '/connexion?deconnecte=1');
  } catch (erreur) {
    return next(erreur);
  }
});

module.exports = router;
