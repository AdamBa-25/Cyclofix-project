'use strict';

// Services PARTAGÉS : validation et hachage des mots de passe.
// Propriétaire : Adam BAJIC. Utilisés par Adam ET par Valentin : ne pas changer
// les signatures sans prévenir l'autre (README §7).

const bcrypt = require('bcrypt');

// Coût bcrypt. 12 est un compromis raisonnable ; ne pas descendre en dessous.
const COUT_BCRYPT = 12;

/**
 * TODO(Adam BAJIC) — Q3
 * Entrée  : motDePasse (any, en pratique la valeur brute du formulaire)
 * Sortie  : { valide: boolean, message: string|null } — message prêt à afficher.
 * Règle   : au moins 10 caractères, dont au moins 1 chiffre.
 * À faire : refuser null/undefined, compter les caractères, chercher un chiffre.
 * Piège   : ne pas utiliser de regex qui compte les octets ; rester simple.
 * @param {string} motDePasse
 * @returns {{ valide: boolean, message: string|null }}
 */
function validerMotDePasse(motDePasse) {
  // TODO(Adam BAJIC, Q3) : implémentation à écrire.
  void motDePasse;
  return undefined;
}

/**
 * TODO(Adam BAJIC) — Q3 (utilisé par Q2, Q5, Q13, Q15, Q19)
 * Entrée  : motDePasse (string en clair)
 * Sortie  : Promise<string> — hash bcrypt salé, à stocker dans utilisateurs.mot_de_passe_hash
 * Piège   : bcrypt tronque au-delà de 72 octets ; ne jamais logger l'entrée.
 * @param {string} motDePasse
 * @returns {Promise<string>}
 */
async function hacherMotDePasse(motDePasse) {
  // TODO(Adam BAJIC, Q3) : bcrypt.hash(motDePasse, COUT_BCRYPT). Ne pas renvoyer le clair.
  void motDePasse;
}

/**
 * TODO(Adam BAJIC) — Q3, Q7, Q13
 * Entrée  : motDePasse (string en clair), hash (string bcrypt stocké en base)
 * Sortie  : Promise<boolean> — true si le mot de passe correspond au hash.
 * Piège   : si le hash est absent/invalide, renvoyer false sans lever d'exception.
 * @param {string} motDePasse
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
async function verifierMotDePasse(motDePasse, hash) {
  // TODO(Adam BAJIC, Q3) : bcrypt.compare, avec try/catch.
  void motDePasse;
  void hash;
}

/**
 * TODO(Adam BAJIC) — Q7
 * Entrée  : aucune
 * Sortie  : string — un hash bcrypt « leurre » (d'un mot de passe aléatoire jetable).
 * Rôle    : permettre à la connexion de toujours appeler verifierMotDePasse,
 *           même quand l'email est inconnu, pour que le temps de réponse soit
 *           identique dans les deux cas (discrétion).
 * Piège   : ne pas calculer ce hash à chaque requête (coût), le calculer une fois
 *           au chargement du module OU fournir un hash constant écrit ici.
 * @returns {string}
 */
function hashFactice() {
  // TODO(Adam BAJIC, Q7) : à implémenter.
}

module.exports = {
  COUT_BCRYPT,
  validerMotDePasse,
  hacherMotDePasse,
  verifierMotDePasse,
  hashFactice,
};
