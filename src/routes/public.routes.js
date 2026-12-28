'use strict';

// Routes publiques d'affichage.
// Propriétaire : Adam BAJIC.

const express = require('express');
const { aFaire } = require('../middlewares/notImplemented');

const router = express.Router();

/**
 * TODO(Adam BAJIC) — Q20
 * Entrée  : requête GET sans paramètre.
 * Sortie  : rendu de views/accueil.ejs dans views/layout.ejs (contenu: 'accueil').
 * À faire : res.render('layout', { contenu: 'accueil', titre: 'Accueil' }).
 */
router.get('/', aFaire());

module.exports = router;
