'use strict';

// Routes des mots de passe : changement (connecté) et oubli (déconnecté).
// Propriétaire : Valentin BEURET.

const express = require('express');
const { setTimeout: attendre } = require('node:timers/promises');
const { aFaire } = require('../middlewares/notImplemented');
const config = require('../config');
const resetService = require('../services/reset.service');
const { normaliserEmail, mettreAJourMotDePasse } = require('../services/user.service');
const { validerMotDePasse, hacherMotDePasse } = require('../services/password.service');
const { detruireSession, fermerToutesLesSessions } = require('../services/session.service');

const router = express.Router();

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Q16, Q17 : la réponse met au moins ce temps, que le compte existe ou non.
const DUREE_MINIMALE_REPONSE_MS = 300;

const MESSAGE_CODE_DEMANDE =
  'Si un compte existe avec cet email, un code a été créé. Appelez-nous au 03 84 00 00 00.';

const MESSAGE_CODE_REFUSE = 'Code refusé. Vérifiez votre saisie ou demandez un nouveau code.';

function completerDelai(debut) {
  return attendre(Math.max(0, DUREE_MINIMALE_REPONSE_MS - (Date.now() - debut)));
}

function rendreSaisie(res, statut, valeurs, erreurs, message = null) {
  return res.status(statut).render('layout', {
    contenu: 'mot-de-passe-oublie-code',
    titre: 'Saisir le code',
    valeurs,
    erreurs,
    message,
  });
}

/** Champ de formulaire reçu, ou chaîne vide. */
function champ(req, nom) {
  const valeur = req.body?.[nom];
  return typeof valeur === 'string' ? valeur : '';
}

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
    await completerDelai(debut);

    return res.redirect(302, '/mot-de-passe-oublie/code?demande=1');
  } catch (erreur) {
    return next(erreur);
  }
});

/**
 * Q16, Q20 — Saisie du code. Affiche le message après une demande.
 */
router.get('/mot-de-passe-oublie/code', (req, res) => {
  const message = req.query.demande === '1' ? MESSAGE_CODE_DEMANDE : null;
  return rendreSaisie(res, 200, {}, {}, message);
});

/**
 * Q17, Q19 — Nouveau mot de passe avec le code. En cas de succès, toutes les
 * connexions du compte sont fermées et le client n'est pas connecté.
 */
router.post('/mot-de-passe-oublie/code', async (req, res, next) => {
  try {
    const email = normaliserEmail(req.body?.email);
    const code = champ(req, 'code').replace(/\s/g, '');
    const motDePasse = champ(req, 'nouveauMotDePasse');
    const confirmation = champ(req, 'confirmationNouveauMotDePasse');

    // On conserve l'email et le code, jamais les mots de passe (Q2).
    const valeurs = { email, code };

    // La saisie est contrôlée avant le code : une faute sur le mot de passe
    // ne coûte pas un essai.
    const erreurs = {};
    if (!FORMAT_EMAIL.test(email)) {
      erreurs.email = 'Indiquez un email valide.';
    }
    if (!/^[0-9]{6}$/.test(code)) {
      erreurs.code = 'Le code est composé de 6 chiffres.';
    }
    const controle = validerMotDePasse(motDePasse);
    if (!controle.valide) {
      erreurs.nouveauMotDePasse = controle.message;
    }
    if (motDePasse !== confirmation) {
      erreurs.confirmationNouveauMotDePasse = 'Les deux mots de passe ne correspondent pas.';
    }
    if (Object.keys(erreurs).length > 0) {
      return rendreSaisie(res, 400, valeurs, erreurs);
    }

    const debut = Date.now();
    const verification = await resetService.verifierCodeReinitialisation(email, code);
    if (!verification.ok) {
      await completerDelai(debut);
      return rendreSaisie(res, 400, valeurs, { global: MESSAGE_CODE_REFUSE });
    }

    const motDePasseHash = await hacherMotDePasse(motDePasse);
    // Le code est consommé avant le changement : deux envois simultanés du
    // même code ne passent pas tous les deux.
    if (!(await resetService.consommerCode(verification.codeId))) {
      return rendreSaisie(res, 400, valeurs, { global: MESSAGE_CODE_REFUSE });
    }
    await mettreAJourMotDePasse(verification.utilisateurId, motDePasseHash);
    await fermerToutesLesSessions(verification.utilisateurId);
    await detruireSession(req);
    res.clearCookie(config.session.nomCookie, { path: '/' });

    return res.redirect(302, '/connexion?motDePasseChange=1');
  } catch (erreur) {
    return next(erreur);
  }
});

module.exports = router;
