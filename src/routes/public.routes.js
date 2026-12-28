'use strict';

// Routes publiques d'affichage.
// Propriétaire : Adam BAJIC.

const express = require('express');

const router = express.Router();

/**
 * Q20 — Page d'accueil. Les boutons s'adaptent à l'état de connexion.
 */
router.get('/', (req, res) => {
  res.render('layout', {
    contenu: 'accueil',
    titre: 'Accueil',
  });
});

module.exports = router;
