'use strict';

// Routes de l'espace client.
// Propriétaire : Adam BAJIC.

const express = require('express');
const { exigerConnexion } = require('../middlewares/auth.middleware');

const router = express.Router();

// Q6 : date de création lisible en français, sans dépendance supplémentaire.
const formateurDate = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeZone: 'Europe/Paris',
});

/**
 * GET /espace — Q6, Q8, Q10, Q20.
 * Page protégée : exigerConnexion a déjà chargé req.utilisateur et posé no-store.
 */
router.get('/espace', exigerConnexion, (req, res) => {
  const utilisateur = req.utilisateur;
  res.render('layout', {
    contenu: 'espace',
    titre: 'Mon compte',
    dateCreation: formateurDate.format(utilisateur.cree_le),
  });
});

module.exports = router;
