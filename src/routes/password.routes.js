'use strict';

// Routes des mots de passe : changement (connecté) et oubli (déconnecté).
// Propriétaire : Valentin BEURET.

const express = require('express');
const { setTimeout: attendre } = require('node:timers/promises');
const { aFaire } = require('../middlewares/notImplemented');
const resetService = require('../services/reset.service');
const { normaliserEmail } = require('../services/user.service');

const router = express.Router();

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Q16 : la réponse met au moins ce temps, que le compte existe ou non.
const DUREE_MINIMALE_REPONSE_MS = 300;

const MESSAGE_CODE_DEMANDE =
  'Si un compte existe avec cet email, un code a été créé. Appelez-nous au 03 84 00 00 00.';

function rendreDemande(res, statut, valeurs, erreurs) {
  return res.status(statut).render('layout', {
    contenu: 'mot-de-passe-oublie',
    titre: 'Mot de passe oublié',
    valeurs,
    erreurs,
  });
}

/**
 * TODO(Valentin BEURET) — Q13, Q14, Q20
 * Entrée  : GET /mot-de-passe (protégé par exigerConnexion).
 * Sortie  : rendu de views/mot-de-passe.ejs (formulaire vide).
 */
router.get('/mot-de-passe', aFaire());

/**
 * TODO(Valentin BEURET) — Q3, Q13, Q14
 * Entrée  : POST /mot-de-passe, champs motDePasseActuel, nouveauMotDePasse,
 *           confirmationNouveauMotDePasse.
 * Sortie  : erreurs → réaffichage 400 avec messages, sans conserver les mots de passe ;
 *           actuel faux → message neutre ; succès → hash mis à jour (hacherMotDePasse),
 *           puis fermerAutresSessions(userId, req.sessionID), l'utilisateur courant
 *           reste connecté, redirection vers /espace avec confirmation.
 * Piège   : ne pas oublier de vérifier le mot de passe actuel ; ne fermer QUE les
 *           autres sessions (Q14) ; ne jamais accepter un mot de passe identique
 *           sans le dire (choix à documenter).
 */
router.post('/mot-de-passe', aFaire());

/**
 * Q15, Q20 — Formulaire de demande de code.
 */
router.get('/mot-de-passe-oublie', (req, res) => rendreDemande(res, 200, {}, {}));

/**
 * Q15, Q16 — Demande d'un code. Même réponse que le compte existe ou non ;
 * le code n'est jamais affiché ni journalisé (Karim le lit avec son outil).
 */
router.post('/mot-de-passe-oublie', async (req, res, next) => {
  try {
    const email = normaliserEmail(req.body?.email);

    // Ces contrôles ne disent rien sur l'existence d'un compte.
    if (email === '') {
      return rendreDemande(res, 400, { email }, { email: 'L’email est obligatoire.' });
    }
    if (!FORMAT_EMAIL.test(email)) {
      return rendreDemande(res, 400, { email }, { email: 'L’email n’a pas un format valide.' });
    }

    const debut = Date.now();
    await resetService.creerCodeReinitialisation(email);
    await attendre(Math.max(0, DUREE_MINIMALE_REPONSE_MS - (Date.now() - debut)));

    return res.redirect(302, '/mot-de-passe-oublie/code?demande=1');
  } catch (erreur) {
    return next(erreur);
  }
});

/**
 * Q16, Q20 — Page de saisie du code. Affiche le message après une demande.
 * Le formulaire reste à construire (Q17, Q19).
 */
router.get('/mot-de-passe-oublie/code', (req, res) => {
  res.render('layout', {
    contenu: 'mot-de-passe-oublie-code',
    titre: 'Saisir le code',
    message: req.query.demande === '1' ? MESSAGE_CODE_DEMANDE : null,
  });
});

/**
 * TODO(Valentin BEURET) — Q17, Q19
 * Entrée  : POST /mot-de-passe-oublie/code, champs email, code, nouveauMotDePasse,
 *           confirmationNouveauMotDePasse.
 * Sortie  : code faux/expiré/déjà utilisé/trop d'essais → MÊME refus, formulaire
 *           réaffiché sans dire lequel ; mot de passe non conforme → erreurs Q3 ;
 *           succès → hash mis à jour, code consommé, fermerToutesLesSessions(userId),
 *           redirection vers /connexion avec « Mot de passe changé, connectez-vous. »
 *           SANS être connecté (Q19).
 * Piège   : détruire aussi la session courante si elle existe ; ne pas laisser
 *           l'ancien code réutilisable ; compter les essais côté base.
 */
router.post('/mot-de-passe-oublie/code', aFaire());

module.exports = router;
