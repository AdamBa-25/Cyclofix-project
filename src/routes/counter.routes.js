'use strict';

// Outil du comptoir (API JSON pour Karim).
// Propriétaire : Valentin BEURET.

const express = require('express');
const { aFaire } = require('../middlewares/notImplemented');

const router = express.Router();

/**
 * TODO(Valentin BEURET) — Q18, Q21
 * Entrée  : GET /api/comptoir/code?email=... , en-tête X-Cle-Comptoir obligatoire.
 * Sortie  : 200 { "email": "...", "code": "123456", "expireLe": "2026-12-28T14:35:00.000Z" } ;
 *           400 si email absent ; 401 { "erreur": "Clé du comptoir invalide." } ;
 *           404 { "erreur": "Aucun code actif pour cet email." }.
 * Middlewares : exigerCleComptoir (Valentin), puis aFaire() à remplacer.
 * Piège   : ne jamais renvoyer autre chose que code + heure de fin ; ne pas
 *           journaliser la clé ni le code ; pas de code dans l'URL.
 */
router.get('/comptoir/code', aFaire());

module.exports = router;
