'use strict';

// Routes des mots de passe : changement (connecté) et oubli (déconnecté).
// Propriétaire : Valentin BEURET.

const express = require('express');
const { aFaire } = require('../middlewares/notImplemented');

const router = express.Router();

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
 * TODO(Valentin BEURET) — Q15, Q16, Q20
 * Entrée  : GET /mot-de-passe-oublie.
 * Sortie  : rendu de views/mot-de-passe-oublie.ejs (champ email + lien vers la saisie du code).
 */
router.get('/mot-de-passe-oublie', aFaire());

/**
 * TODO(Valentin BEURET) — Q15, Q16
 * Entrée  : POST /mot-de-passe-oublie, champ email.
 * Sortie  : TOUJOURS la même réponse, compte existant ou non :
 *           « Si un compte existe avec cet email, un code a été créé.
 *             Appelez-nous au 03 84 00 00 00. »
 *           puis redirection vers /mot-de-passe-oublie/code.
 * Effet   : resetService.creerCodeReinitialisation(email) si le compte existe.
 * Piège   : pas de 404, pas de message différent, pas d'écart de temps flagrant ;
 *           ne jamais afficher le code dans la réponse HTTP.
 */
router.post('/mot-de-passe-oublie', aFaire());

/**
 * TODO(Valentin BEURET) — Q17, Q18, Q19, Q20
 * Entrée  : GET /mot-de-passe-oublie/code.
 * Sortie  : rendu de views/mot-de-passe-oublie-code.ejs : email, code à 6 chiffres,
 *           nouveau mot de passe + confirmation.
 */
router.get('/mot-de-passe-oublie/code', aFaire());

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
