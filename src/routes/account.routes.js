'use strict';

// Routes de l'espace client.
// Propriétaire : Adam BAJIC.

const express = require('express');
const { aFaire } = require('../middlewares/notImplemented');

const router = express.Router();

/**
 * TODO(Adam BAJIC) — Q6, Q8, Q10, Q20
 * Entrée  : GET /espace (protégé par exigerConnexion).
 * Sortie  : rendu de views/espace.ejs avec prenom, nom, email, cree_le (date
 *           lisible en français) ; liens vers /mot-de-passe et bouton de déconnexion.
 * Piège   : ne jamais transmettre mot_de_passe_hash ni l'id de session à la vue ;
 *           envoyer Cache-Control: no-store pour empêcher le retour arrière après
 *           déconnexion (Q12).
 */
router.get('/espace', aFaire());

module.exports = router;
