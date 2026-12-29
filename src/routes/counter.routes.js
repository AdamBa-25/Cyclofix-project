'use strict';

// Outil du comptoir (API JSON pour Karim).
// Propriétaire : Valentin BEURET.

const express = require('express');
const { exigerCleComptoir } = require('../middlewares/counterKey.middleware');
const counterService = require('../services/counter.service');

const router = express.Router();

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Q18, Q21 — GET /api/comptoir/code?email=... : Karim lit le code d'un client.
 * La clé du comptoir est vérifiée avant tout le reste. Ni la clé ni le code
 * ne sont journalisés.
 */
router.get('/comptoir/code', exigerCleComptoir, async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store');

    const email = typeof req.query.email === 'string' ? req.query.email.trim() : '';
    if (!FORMAT_EMAIL.test(email)) {
      return res.status(400).json({ erreur: 'Email absent ou mal formé.' });
    }

    const resultat = await counterService.lireCodePourComptoir(email);
    if (!resultat) {
      return res.status(404).json({ erreur: 'Aucun code actif pour cet email.' });
    }
    return res.json(resultat);
  } catch (erreur) {
    return next(erreur);
  }
});

module.exports = router;
