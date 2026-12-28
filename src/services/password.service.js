'use strict';

// Services PARTAGÉS : validation et hachage des mots de passe.
// Propriétaire : Adam BAJIC. Utilisés par Adam ET par Valentin : ne pas changer
// les signatures sans prévenir l'autre (README §7).

const crypto = require('node:crypto');
const bcrypt = require('bcrypt');

// Coût bcrypt. 12 est un compromis raisonnable ; ne pas descendre en dessous.
const COUT_BCRYPT = 12;

const LONGUEUR_MINIMALE = 10;

/**
 * Q3 — Vérifie qu'un mot de passe respecte la règle de la cliente :
 * au moins 10 caractères, dont au moins un chiffre.
 * @param {string} motDePasse
 * @returns {{ valide: boolean, message: string|null }} message prêt à afficher
 */
function validerMotDePasse(motDePasse) {
  if (typeof motDePasse !== 'string' || motDePasse.length === 0) {
    return { valide: false, message: 'Le mot de passe est obligatoire.' };
  }

  // [...chaine] compte les caractères (points de code), pas les octets.
  const caracteres = [...motDePasse];
  const tropCourt = caracteres.length < LONGUEUR_MINIMALE;
  const sansChiffre = !/[0-9]/.test(motDePasse);

  if (tropCourt && sansChiffre) {
    return {
      valide: false,
      message:
        'Le mot de passe doit contenir au moins 10 caractères et au moins un chiffre.',
    };
  }
  if (tropCourt) {
    return { valide: false, message: 'Le mot de passe doit contenir au moins 10 caractères.' };
  }
  if (sansChiffre) {
    return { valide: false, message: 'Le mot de passe doit contenir au moins un chiffre.' };
  }
  return { valide: true, message: null };
}

/**
 * Q3 — Hache le mot de passe avec bcrypt (sel inclus), coût 12.
 * @param {string} motDePasse
 * @returns {Promise<string>} hash bcrypt à stocker dans utilisateurs.mot_de_passe_hash
 */
async function hacherMotDePasse(motDePasse) {
  return bcrypt.hash(String(motDePasse), COUT_BCRYPT);
}

/**
 * Q3, Q7, Q13 — Compare un mot de passe en clair à un hash bcrypt.
 * Ne lève jamais d'exception : un hash absent ou invalide donne false.
 * @param {string} motDePasse
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
async function verifierMotDePasse(motDePasse, hash) {
  if (typeof motDePasse !== 'string' || typeof hash !== 'string' || hash.length === 0) {
    return false;
  }
  try {
    return await bcrypt.compare(motDePasse, hash);
  } catch {
    return false;
  }
}

// Hash leurre (Q7) : calculé une seule fois, jamais avec une entrée utilisateur.
// Il permet à la connexion d'appeler bcrypt même quand l'email est inconnu,
// pour que le temps de réponse ne révèle pas l'existence du compte.
let hashFacticeMemorise = null;

function calculerHashFactice() {
  // Valeur jetable aléatoire : personne ne connaît le mot de passe correspondant.
  const valeurJetable = crypto.randomBytes(32).toString('hex');
  return bcrypt.hashSync(valeurJetable, COUT_BCRYPT);
}

/**
 * Q7 — Hash bcrypt « leurre » pour la connexion quand l'email est inconnu.
 * Le premier appel calcule le hash (environ 300 ms), les suivants le réutilisent.
 * @returns {string}
 */
function hashFactice() {
  if (hashFacticeMemorise === null) {
    hashFacticeMemorise = calculerHashFactice();
  }
  return hashFacticeMemorise;
}

module.exports = {
  COUT_BCRYPT,
  validerMotDePasse,
  hacherMotDePasse,
  verifierMotDePasse,
  hashFactice,
};
