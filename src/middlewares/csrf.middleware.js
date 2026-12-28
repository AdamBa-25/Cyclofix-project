'use strict';

// Protection CSRF des formulaires.
// Propriétaire : Adam BAJIC.
//
// Stratégie retenue (Q21 et README §5) :
//   1. cookie de session en SameSite=Lax (déjà configuré dans src/app.js) ;
//   2. vérification de l'origine sur chaque POST/PUT/PATCH/DELETE ;
//   3. les routes /api/* protégées par une clé ou par la session restent
//      utilisables depuis /api-docs : même origine, donc même contrôle.

const METHODES_A_PROTEGER = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Q12, Q21 — Vérifie que la requête vient bien de notre propre site.
 * Accepte si Origin (ou à défaut Referer) désigne le même hôte que la requête.
 * Refuse une origine absente ou étrangère par 403 (défense en profondeur,
 * même si SameSite=Lax protège déjà le cookie de session).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function verifierOrigine(req, res, next) {
  if (!METHODES_A_PROTEGER.has(req.method)) {
    return next();
  }

  const entete = req.get('Origin') || req.get('Referer') || '';
  const hote = req.get('host') || '';

  if (entete === '' || hote === '' || entete === 'null') {
    return refuser(req, res);
  }

  let origine;
  try {
    origine = new URL(entete);
  } catch {
    return refuser(req, res);
  }

  // On compare l'hôte (nom + port) : le schéma http/https peut différer
  // derrière un reverse proxy, mais jamais le site émetteur.
  if (origine.host.toLowerCase() !== hote.toLowerCase()) {
    return refuser(req, res);
  }

  return next();
}

function refuser(req, res) {
  if (req.path.startsWith('/api/')) {
    res.status(403).json({ erreur: 'Origine de la requête refusée.' });
    return;
  }
  res.status(403).render('layout', {
    contenu: 'erreur-403',
    titre: 'Requête refusée',
  });
}

module.exports = { verifierOrigine };
