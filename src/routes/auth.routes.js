'use strict';

// Routes des comptes : inscription, connexion, déconnexion.
// Propriétaire : Adam BAJIC.

const express = require('express');
const { aFaire } = require('../middlewares/notImplemented');

const router = express.Router();

/**
 * TODO(Adam BAJIC) — Q2, Q20
 * Entrée  : GET /inscription
 * Sortie  : rendu de views/inscription.ejs (formulaire vide, valeurs vides).
 * À faire : res.render('layout', { contenu: 'inscription', titre: 'Créer un compte',
 *           valeurs: {}, erreurs: {} }).
 */
router.get('/inscription', aFaire());

/**
 * TODO(Adam BAJIC) — Q1, Q2, Q3, Q4, Q5
 * Entrée  : POST /inscription, champs prenom, nom, email, motDePasse,
 *           confirmationMotDePasse (x-www-form-urlencoded).
 * Sortie  : erreurs de validation → réaffichage 400 du formulaire AVEC prenom, nom,
 *           email conservés (jamais les mots de passe), messages par champ ;
 *           email déjà pris → 409 avec le message exact
 *           « Un compte existe déjà avec cet email. » ;
 *           succès → compte créé, session régénérée, req.session.userId = id,
 *           redirection 302 vers /espace (Q5, connexion automatique).
 * Piège   : valider AVANT d'insérer, mais laisser la contrainte UNIQUE trancher la
 *           course ; normaliser l'email ; ne jamais réafficher le mot de passe.
 */
router.post('/inscription', aFaire());

/**
 * TODO(Adam BAJIC) — Q7, Q8, Q20
 * Entrée  : GET /connexion (paramètre facultatif ?retour=... déjà en session).
 * Sortie  : rendu de views/connexion.ejs, avec un message neutre éventuel
 *           (déconnexion, mot de passe changé) et l'email éventuellement conservé.
 */
router.get('/connexion', aFaire());

/**
 * TODO(Adam BAJIC) — Q7, Q8, Q9, Q10
 * Entrée  : POST /connexion, champs email, motDePasse.
 * Sortie  : échec → 401, message EXACT « Email ou mot de passe incorrect. »,
 *           temps de réponse équivalent que l'email existe ou non (appeler
 *           toujours verifierMotDePasse, avec hashFactice si compte absent) ;
 *           succès → régénération de session, req.session.userId = id,
 *           redirection vers l'adresse interne mémorisée (Q8) ou /espace.
 * Piège   : ne pas créer de session avant validation ; ne pas révéler l'existence
 *           du compte par le message, le code HTTP ou la durée.
 */
router.post('/connexion', aFaire());

/**
 * TODO(Adam BAJIC) — Q12, Q9
 * Entrée  : POST /deconnexion (aucun champ).
 * Sortie  : session détruite en base, cookie effacé, redirection 302 vers
 *           /connexion avec le message « Vous êtes déconnecté ».
 * Piège   : détruire côté serveur (pas seulement le cookie) ; envoyer
 *           Cache-Control: no-store sur la réponse et sur les pages protégées.
 */
router.post('/deconnexion', aFaire());

module.exports = router;
