'use strict';

// Réponse commune des routes non implémentées (infrastructure, Adam BAJIC).
// Aucune fonctionnalité métier ici : tant que la route n'est pas écrite,
// elle répond 501 « À faire ».

/**
 * Fabrique un gestionnaire de route qui répond 501 « À faire ».
 * @returns {(req: import('express').Request, res: import('express').Response) => void}
 */
function aFaire() {
  return function routeNonImplementee(req, res) {
    res.status(501).type('text/plain; charset=utf-8').send('À faire');
  };
}

module.exports = { aFaire };
