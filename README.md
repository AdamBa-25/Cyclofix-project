# Cyclo’Fix — espace client

Projet noté R301 — binôme **Adam BAJIC** et **Valentin BEURET**.
Rendu : **jeudi 31 décembre 2026, 23 h 59**.

- Dépôt GitHub (public) : <https://github.com/AdamBa-25/Cyclofix-project>
- Clonage : `git clone https://github.com/AdamBa-25/Cyclofix-project.git`
- Branches de travail : `Adam` et `Val`, fusionnées dans `main` avant le rendu.

> **État du dépôt (30 décembre 2026) — prêt pour le rendu.**
> La partie d’**Adam BAJIC** (comptes et connexion, A1 à A9) et celle de
> **Valentin BEURET** (mots de passe et outil du comptoir, V1 à V6) sont
> terminées, relues et fusionnées dans `main`. Aucune route ne répond plus
> `501 À faire`. Les parcours complets (inscription, connexion, changement de
> mot de passe, oubli par code, outil du comptoir) ont été testés de bout en
> bout sur une base PostgreSQL recréée. Voir §10 pour la vérification finale.

---

## 1. Présentation

Cyclo’Fix est un atelier de réparation de vélos à Belfort. Nora Benali, la
gérante, veut un **espace client** sur son site : créer un compte, se connecter,
rester connecté pendant la navigation, se déconnecter, changer son mot de passe
et retrouver l’accès en cas d’oubli.

Cette première étape ne contient **que les comptes** : ni suivi des réparations,
ni rendez-vous, ni paiement, ni connexion via Google/Facebook (cahier des charges,
« Ce que je ne veux pas »).

Deux contraintes structurent tout le projet :

- **la discrétion** : on ne doit pas pouvoir découvrir qui est client en essayant
  des emails (messages identiques, temps de réponse comparables) ;
- **la confiance** : les mots de passe ne sont jamais stockés en clair, et une
  déconnexion est réelle côté serveur.

Le projet est réalisé à deux. Ce dépôt sert de socle commun : il fixe les
signatures partagées et la répartition des fichiers **avant** d’écrire la
moindre fonctionnalité, pour que les deux personnes ne modifient presque jamais
le même fichier.

---

## 2. Installation pas à pas

Cette section s’adresse aussi à une personne qui n’est pas développeuse.
Suivez les étapes dans l’ordre ; à la fin, l’application doit démarrer.

### 2.1 Prérequis

| Outil | Version minimale | À quoi ça sert |
|---|---|---|
| Node.js | 20 | exécuter le serveur JavaScript |
| npm | fourni avec Node.js | installer les bibliothèques |
| PostgreSQL | 14 | stocker les comptes et les sessions |
| Git | n’importe quelle version récente | récupérer le dépôt |

Vérifier ce qui est déjà installé, dans un terminal :

```bash
node -v      # doit afficher v20.x ou plus
npm -v
psql --version
```

Si Node.js manque : installer la version **LTS** depuis <https://nodejs.org>.
Si PostgreSQL manque : utiliser l’installateur de <https://www.postgresql.org/download/>
(ou `sudo apt install postgresql` sous Debian/Ubuntu, `brew install postgresql@16`
avec Homebrew sur macOS). Sous Windows, l’installateur fournit « SQL Shell (psql) »
et le service PostgreSQL démarre automatiquement.

### 2.2 Récupérer le projet

```bash
git clone https://github.com/AdamBa-25/Cyclofix-project.git
cd Cyclofix-project
npm install
```

`npm install` télécharge les bibliothèques dans `node_modules/` (dossier ignoré
par Git).

### 2.3 Créer la base et l’utilisateur PostgreSQL

Ouvrir une session `psql` en tant qu’administrateur :

- Linux : `sudo -u postgres psql`
- macOS (Homebrew) : `psql postgres`
- Windows : ouvrir « SQL Shell (psql) », valider les valeurs par défaut,
  saisir le mot de passe choisi à l’installation.

Puis exécuter (remplacer `motdepasse_a_changer`) :

```sql
CREATE ROLE cyclofix LOGIN PASSWORD 'motdepasse_a_changer';
CREATE DATABASE cyclofix OWNER cyclofix;
\q
```

> Le rôle et le mot de passe choisis ici doivent se retrouver à l’identique dans
> `DATABASE_URL` à l’étape suivante.

### 2.4 Configurer l’application

```bash
cp .env.example .env
```

Sous Windows, copier le fichier `.env.example` et le renommer `.env`.

Ouvrir `.env` dans un éditeur de texte et renseigner :

| Variable | Rôle | Exemple |
|---|---|---|
| `PORT` | port HTTP | `3000` |
| `DATABASE_URL` | connexion PostgreSQL | `postgres://cyclofix:motdepasse_a_changer@localhost:5432/cyclofix` |
| `SESSION_SECRET` | signature du cookie de session | valeur aléatoire de 64 caractères hexadécimaux |
| `CLE_COMPTOIR` | clé de l’outil de Karim | valeur aléatoire de 32 caractères hexadécimaux |

Générer les deux secrets sans les inventer à la main :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

`.env` ne doit **jamais** être commité : il est déjà dans `.gitignore`.
`.env.example` contient seulement des valeurs d’exemple.

### 2.5 Créer les tables

```bash
npm run db:init
```

Le script lit `db/schema.sql` et crée les trois tables :
`utilisateurs`, `codes_reinitialisation` et `session`.
Il peut être relancé sans danger (le schéma est idempotent).

Vérification facultative :

```bash
psql "postgres://cyclofix:motdepasse_a_changer@localhost:5432/cyclofix" -c "\dt"
```

### 2.6 Données d’exemple

```bash
npm run db:seed
```

Crée (ou retrouve, sans doublon) les deux comptes de démonstration décrits en §4.
Le script peut être relancé autant de fois que nécessaire : les comptes déjà
présents ne sont pas modifiés. Voir §4.

### 2.7 Lancer le serveur

```bash
npm start
```

Attendu dans le terminal :

```text
[postgres] connexion établie.
Cyclo’Fix — serveur démarré sur http://localhost:3000
Documentation : http://localhost:3000/api-docs
```

- <http://localhost:3000> : accueil ;
- <http://localhost:3000/api-docs> : documentation Swagger ;
- mot de passe oublié : <http://localhost:3000/mot-de-passe-oublie> ;
- outil du comptoir (Karim) : sur `/api-docs`, cliquer **Authorize**, saisir la
  valeur de `CLE_COMPTOIR` (fichier `.env`), puis essayer `GET /api/comptoir/code`
  avec l’email du client. L’heure `expireLe` est en UTC (ajouter 1 h en hiver
  pour l’heure française) ;
- pour développer avec rechargement automatique : `npm run dev` ;
- arrêter : `Ctrl+C`.

### 2.8 Problèmes fréquents

| Message | Cause probable | Solution |
|---|---|---|
| `role "cyclofix" does not exist` | rôle non créé / mauvais nom | refaire §2.3 |
| `password authentication failed` | mot de passe différent de `DATABASE_URL` | corriger l’un ou l’autre |
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL arrêté | démarrer le service PostgreSQL |
| `variable d'environnement manquante` | `.env` absent ou incomplet | refaire §2.4 |
| `EADDRINUSE` | port 3000 déjà utilisé | changer `PORT` dans `.env` |
| `relation "session" does not exist` | tables non créées | `npm run db:init` |

---

## 3. Arborescence commentée

```text
Cyclofix-project/
├── package.json                  scripts npm + dépendances
├── package-lock.json             versions verrouillées (généré par npm install)
├── .env.example                  modèle de configuration, sans secret réel
├── .gitignore                    node_modules/, .env, sujet/
├── README.md                     ce document
├── server.js                     démarrage HTTP (Adam)
│
├── db/
│   ├── schema.sql                tables utilisateurs / codes / session (Adam + Valentin, figé)
│   ├── init.js                   applique schema.sql (Adam)
│   └── seed.js                   deux comptes d’exemple, idempotent (Adam, Q23)
│
├── public/
│   └── css/
│       └── style.css             CSS minimal, lisible sur téléphone (Adam)
│
├── src/
│   ├── app.js                    câblage Express : EJS, statique, sessions, routes (Adam)
│   ├── config.js                 lecture de .env, durées, noms de cookie (Adam)
│   ├── db.js                     pool PostgreSQL partagé (Adam)
│   │
│   ├── routes/
│   │   ├── public.routes.js      GET / (Adam)
│   │   ├── auth.routes.js        inscription, connexion, déconnexion (Adam)
│   │   ├── account.routes.js     espace client (Adam)
│   │   ├── password.routes.js    changement + mot de passe oublié (Valentin)
│   │   └── counter.routes.js     outil du comptoir, JSON (Valentin)
│   │
│   ├── services/
│   │   ├── password.service.js   validation + hachage PARTAGÉS (Adam)
│   │   ├── user.service.js       requêtes utilisateurs (Adam)
│   │   ├── session.service.js    sessions en base (Adam)
│   │   ├── reset.service.js      codes de réinitialisation (Valentin)
│   │   └── counter.service.js    clé du comptoir + lecture du code (Valentin)
│   │
│   ├── middlewares/
│   │   ├── notImplemented.js     utilitaire de squelette (plus monté au rendu)
│   │   ├── error.middleware.js   404 et 500 (Adam)
│   │   ├── auth.middleware.js    protection des pages (Adam)
│   │   ├── csrf.middleware.js    contrôle d’origine (Adam)
│   │   └── counterKey.middleware.js  clé du comptoir (Valentin)
│   │
│   └── swagger/
│       ├── index.js              configuration OpenAPI générale (Valentin)
│       ├── auth.docs.js          documentation des routes d’Adam
│       └── password.docs.js      documentation des routes de Valentin
│
└── views/
    ├── layout.ejs                gabarit commun (titre, menu, contenu, pied)
    ├── menu.ejs                  menu connecté / déconnecté (Q20)
    ├── accueil.ejs               page d’accueil (Adam)
    ├── inscription.ejs           formulaire d’inscription (Adam)
    ├── connexion.ejs             formulaire de connexion (Adam)
    ├── espace.ejs                espace client (Adam)
    ├── mot-de-passe.ejs          changement de mot de passe (Valentin)
    ├── mot-de-passe-oublie.ejs   demande de code (Valentin)
    ├── mot-de-passe-oublie-code.ejs  code + nouveau mot de passe (Valentin)
    ├── erreur-403.ejs            requête refusée par le contrôle CSRF
    ├── erreur-404.ejs            page introuvable
    └── erreur-500.ejs            erreur serveur
```

**Règle d’or :** un fichier appartient à une seule personne (indiquée
ci-dessus). Si l’autre doit y toucher, il le signale et passe par une pull request,
et le propriétaire relit.

---

## 4. Comptes d’exemple

Créés par `npm run db:seed` (Q23), avec des mots de passe respectant Q3
(10 caractères dont 1 chiffre). Emails **en minuscules**, comptes fictifs.

| Prénom | Nom | Email | Mot de passe | Rôle |
|---|---|---|---|---|
| Paul | Martin | `paul.martin@example.fr` | `MotDePasse1` | client de démonstration |
| Claire | Dubois | `claire.dubois@example.fr` | `MotDePasse2` | client de démonstration |

Contraintes respectées :

- emails **en minuscules** ;
- pas de vrai secret : uniquement des comptes de démonstration ;
- mots de passe écrits ici **uniquement** parce que ce sont des comptes fictifs ;
- le script peut être relancé sans créer de doublons (`ON CONFLICT (email) DO NOTHING`) ;
- en base, seuls des hash bcrypt sont stockés, jamais les mots de passe en clair.

---

## 5. Choix techniques

Choix déjà fixés par le squelette (à conserver) :

1. **Express 5 + EJS, sans framework navigateur.** Les pages sont rendues par le
   serveur (Q20). Aucun JavaScript client n’est nécessaire.
2. **Gabarit unique** : `views/layout.ejs` reçoit `{ contenu, titre }` et inclut
   `views/<contenu>.ejs`. Pas de dépendance de mise en page supplémentaire.
3. **Sessions en base PostgreSQL** via `connect-pg-simple` (Q9 à Q11) : elles
   survivent à un redémarrage du serveur, plusieurs appareils sont possibles.
   Cookie : nom `cyclofix.sid`, `HttpOnly`, `SameSite=Lax`, `Secure` en production,
   durée **2 heures non prolongées** (`rolling: false`), table `session`.
4. **Mots de passe hachés avec bcrypt**, coût 12, jamais stockés ni journalisés en
   clair. Le hash ne sort jamais des services.
5. **Codes de réinitialisation stockés en clair**, volontairement : Karim doit
   pouvoir les lire (Q18). Ils sont à 6 chiffres, valables 15 minutes, à usage
   unique, un seul actif par client, et le nombre d’essais est limité à 5
   (notre choix : le sujet ne fixe pas de nombre).
6. **Protection CSRF** : cookie `SameSite=Lax` **et** vérification de l’origine
   sur les POST. Swagger UI envoie ses requêtes depuis la même origine, il reste
   donc utilisable (Q21).
7. **Discrétion** : messages identiques et temps de réponse comparables pour la
   connexion et pour la demande de code. L’inscription fait exception, comme
   autorisé par Q4 : « Un compte existe déjà avec cet email. »
8. **Squelette honnête** : pendant le développement, toute route non écrite
   répondait `501 À faire` (utilitaire `notImplemented.js`) ; aucun accès protégé
   n’a jamais été laissé ouvert par un middleware vide. Au rendu, toutes les
   routes sont branchées.
9. **Configuration par `.env`** uniquement ; aucun secret dans le code, y compris
   la clé du comptoir (Q18).

Tranché pendant le développement de la partie d’Adam :

- **date de création** : `Intl.DateTimeFormat('fr-FR', { dateStyle: 'long',
  timeZone: 'Europe/Paris' })`, par exemple « 28 décembre 2026 » ;
- **page d’accueil** : texte de présentation + boutons qui suivent l’état de
  connexion (« Mon compte » si connecté, sinon « Créer un compte » / « Se
  connecter ») ;
- **journalisation** : aucune écriture de mot de passe, de hash, de cookie ou
  de code dans les journaux ; seules les erreurs techniques sont journalisées ;
- **messages de déconnexion / mot de passe changé** : portés par un paramètre
  d’URL (`?deconnecte=1`, `?motDePasseChange=1`) et non par la session, car la
  session est détruite au moment de la redirection (Q12, Q19) ;
- **doublon à l’inscription** : réponse `409` avec le message exact de Q4.

Tranché pendant le développement de la partie de Valentin :

- **mot de passe actuel faux** (Q13) : réponse `400`, « Le mot de passe actuel
  est incorrect. » sous le champ ; aucun mot de passe n’est réaffiché ;
- **nouveau mot de passe identique à l’ancien** : refusé lors du changement
  connecté (non demandé par le sujet) ;
- **confirmation du changement** : affichée sur `/mot-de-passe?change=1` et non
  sur `/espace`, qui est un fichier d’Adam ;
- **code en attente** : annulé quand le client change son mot de passe depuis
  son compte ;
- **essais sur un code** : les 5 essais s’additionnent sur les codes créés dans
  les 15 dernières minutes ; redemander un code ne remet donc pas le compteur à
  zéro, et l’outil du comptoir suit la même règle. Contrepartie : quelqu’un qui
  connaît l’email d’un client peut bloquer sa réinitialisation pendant
  15 minutes, et recommencer ensuite ;
- **refus d’un code** (Q17) : un seul message pour un code faux, expiré, utilisé
  ou essayé trop de fois ;
- **faute de saisie** (format du code, nouveau mot de passe) : contrôlée avant le
  code, elle ne coûte pas d’essai ;
- **demandes de code** : leur nombre n’est pas limité ; c’est le plafond d’essais
  qui protège le code.

---

## 6. Répartition du travail

Deux parties de volume équivalent. Adam prend **les comptes et la connexion**
(inscription, connexion, sessions, protection, CSRF), Valentin prend **les mots
de passe et l’outil du comptoir** (changement, oubli, codes, API de Karim).

| Domaine | Adam BAJIC | Valentin BEURET |
|---|---|---|
| Routes | `/`, `/inscription`, `/connexion`, `/deconnexion`, `/espace` | `/mot-de-passe`, `/mot-de-passe-oublie`, `/mot-de-passe-oublie/code`, `/api/comptoir/code` |
| Services | `password.service.js` (partagé), `user.service.js`, `session.service.js` | `reset.service.js`, `counter.service.js` |
| Middlewares | `auth.middleware.js`, `csrf.middleware.js` | `counterKey.middleware.js` |
| Vues | accueil, inscription, connexion, espace, menu, layout, CSS | mot-de-passe, mot-de-passe-oublie, mot-de-passe-oublie-code |
| Swagger | `auth.docs.js` | `swagger/index.js`, `password.docs.js` |
| Données | `db/seed.js`, comptes d’exemple | jeu de codes de test |

Les deux relisent les pull requests de l’autre. Les tests croisés (§9) sont
faits par la personne qui n’a pas écrit la fonctionnalité.

### 6.1 Partie Adam BAJIC — comptes et connexion

> **Avancement : A1 à A9 terminées et vérifiées le 28 décembre 2026.** Les cases
> ci-dessous sont cochées après tests manuels (curl, base PostgreSQL recréée).
> Valentin peut s’appuyer sur `password.service.js`, `user.service.js`,
> `session.service.js` et `exigerConnexion` (signatures inchangées, §7.2).

#### A1. Services partagés : validation et hachage du mot de passe

**Fichiers :** `src/services/password.service.js`
**Routes :** aucune (brique utilisée par tout le monde)
**Questions :** Q3, Q7

**Étapes :**

1. Écrire `validerMotDePasse(motDePasse)` : refuser tout ce qui n’est pas une
   chaîne, exiger au moins 10 caractères et au moins un chiffre ; renvoyer
   `{ valide, message }` avec un message prêt à afficher.
2. Écrire `hacherMotDePasse(motDePasse)` avec `bcrypt.hash(motDePasse, 12)`.
3. Écrire `verifierMotDePasse(motDePasse, hash)` avec `bcrypt.compare`, en
   renvoyant `false` si le hash est absent ou invalide.
4. Écrire `hashFactice()` : un hash bcrypt d’une valeur jetable, calculé une
   seule fois, utilisé par la connexion quand l’email est inconnu.
5. Prévenir Valentin dès que ces fonctions sont prêtes : il ne peut pas finir le
   changement de mot de passe sans elles.

**Pièges de sécurité :**

- ne jamais journaliser le mot de passe ni le hash ;
- ne pas « assouplir » la règle des 10 caractères ;
- ne pas hacher côté navigateur : le hachage se fait sur le serveur ;
- un hash bcrypt ne se déchiffre pas : ne pas chercher à retrouver le mot de passe.

**Terminé si :**

- [x] `validerMotDePasse` refuse 9 caractères, accepte 10 caractères dont 1 chiffre
- [x] `hacherMotDePasse` produit des hash différents pour le même mot de passe (sel)
- [x] `verifierMotDePasse` renvoie `true` pour le bon mot de passe, `false` sinon
- [x] `verifierMotDePasse` renvoie `false` sans planter si le hash est `null`
- [x] `hashFactice()` renvoie un hash valide et n’est pas recalculé à chaque appel
- [x] aucun `console.log` ne contient de mot de passe

#### A2. Inscription

**Fichiers :** `src/routes/auth.routes.js`, `src/services/user.service.js`,
`src/services/password.service.js`, `views/inscription.ejs`, `src/swagger/auth.docs.js`
**Routes :** `GET /inscription`, `POST /inscription`
**Questions :** Q1, Q2, Q3, Q4, Q5

**Étapes :**

1. `GET /inscription` : rendre `layout` avec `contenu: 'inscription'`.
2. Construire le formulaire : `prenom`, `nom`, `email`, `motDePasse`,
   `confirmationMotDePasse`, tous obligatoires (`required`), avec `label`.
3. Dans `POST`, récupérer les champs, `trim` sur prénom/nom/email, normaliser
   l’email en minuscules.
4. Valider : champs vides, format d’email simple, mot de passe conforme (A1),
   les deux saisies identiques. En cas d’erreur, réafficher le formulaire en
   `400` **avec prenom, nom, email conservés** et jamais les mots de passe.
5. Hacher le mot de passe (A1), puis appeler `creerUtilisateur`.
6. Si PostgreSQL renvoie l’erreur `23505` (email déjà pris), réafficher avec le
   message exact : « Un compte existe déjà avec cet email. »
7. En cas de succès : régénérer la session, poser `req.session.userId`,
   rediriger en `302` vers `/espace` (Q5).
8. Documenter les réponses dans `auth.docs.js`.

**Pièges de sécurité :**

- l’unicité doit être garantie par la contrainte SQL, pas par un `SELECT` préalable
  (deux inscriptions simultanées) ;
- ne pas renvoyer le hash ni l’objet utilisateur complet dans la vue ;
- ne pas mettre l’email dans l’URL ;
- conserver les champs ne doit jamais conserver les mots de passe ;
- valider côté serveur même si le navigateur valide déjà.

**Terminé si :**

- [x] les 5 champs vides affichent 5 messages distincts
- [x] un mot de passe de 9 caractères est refusé, un de 10 avec 1 chiffre accepté
- [x] deux mots de passe différents sont refusés
- [x] `Paul.Martin@Example.fr` puis `paul.martin@example.fr` → doublon refusé
- [x] le message du doublon est exactement « Un compte existe déjà avec cet email. »
- [x] après une erreur, prénom/nom/email sont préremplis, mots de passe vides
- [x] après succès, l’utilisateur arrive sur `/espace` sans se reconnecter
- [x] la base ne contient que des hash bcrypt dans `mot_de_passe_hash`
- [x] `POST /inscription` figure dans `/api-docs`

#### A3. Connexion

**Fichiers :** `src/routes/auth.routes.js`, `src/services/user.service.js`,
`src/services/password.service.js`, `src/services/session.service.js`,
`views/connexion.ejs`, `src/swagger/auth.docs.js`
**Routes :** `GET /connexion`, `POST /connexion`
**Questions :** Q7, Q8, Q9, Q10

**Étapes :**

1. `GET /connexion` : rendre le formulaire, afficher un message neutre si l’URL
   contient `?deconnecte=1` ou `?motDePasseChange=1` (la session est détruite au
   moment de la redirection, elle ne peut donc pas porter le message).
2. `POST` : normaliser l’email, chercher l’utilisateur.
3. **Toujours** appeler `verifierMotDePasse` : avec le vrai hash si le compte
   existe, avec `hashFactice()` sinon. Ignorer le résultat du hash factice.
4. En cas d’échec, répondre `401` avec le message unique :
   « Email ou mot de passe incorrect. » (aucune indication sur l’email).
5. En cas de succès : `regenererSession(req)` (anti-fixation), poser
   `req.session.userId = utilisateur.id`, puis rediriger vers l’adresse interne
   mémorisée (Q8) ou `/espace`.
6. Ne jamais mémoriser le mot de passe ni l’email en session.
7. Documenter les réponses dans `auth.docs.js`.

**Pièges de sécurité :**

- message, code HTTP et durée identiques dans les deux cas d’échec ;
- ne pas régénérer la session après avoir posé `userId` (sinon on le perd) ;
- ne pas faire de redirection ouverte : l’adresse de retour doit être interne ;
- limiter les tentatives sans révéler l’existence du compte (voir A4/A8) ;
- ne pas connecter l’utilisateur avant la fin des vérifications.

**Terminé si :**

- [x] email inconnu et mot de passe faux donnent le même message et le même code
- [x] les deux cas prennent un temps comparable (mesurer au moins 10 essais)
- [x] l’identifiant de session change après connexion
- [x] `req.session.userId` correspond au bon utilisateur
- [x] `/espace` demandé avant connexion ramène bien à `/espace` après connexion
- [x] `?retour=https://example.com` n’est pas suivi
- [x] `POST /connexion` figure dans `/api-docs`

#### A4. Sessions : durée, base, plusieurs appareils

**Fichiers :** `src/app.js` (déjà configuré), `src/services/session.service.js`,
`src/config.js`
**Routes :** aucune directement (s’applique à toutes)
**Questions :** Q9, Q10, Q11

**Étapes :**

1. Vérifier la configuration existante : `store: PgSession`, `rolling: false`,
   `maxAge` de 2 heures, `saveUninitialized: false`, `resave: false`.
2. Écrire `compterSessionsActives(utilisateurId)` (utile aux tests).
3. Écrire `fermerAutresSessions` et `fermerToutesLesSessions` (utilisées par
   Valentin) en interrogeant la table `session` sur `sess->>'userId'`.
4. Tester : se connecter sur deux navigateurs, vérifier deux lignes `session`.
5. Tester : attendre/forcer l’expiration, vérifier la redirection vers
   `/connexion`.
6. Redémarrer le serveur : la session doit survivre.

**Pièges de sécurité :**

- `rolling: true` prolongerait la session à chaque clic : interdit (Q9) ;
- ne pas stocker de données sensibles dans la session (elle est lisible en base) ;
- ne jamais supprimer la session courante dans `fermerAutresSessions` ;
- la session doit être détruite côté serveur, pas seulement côté navigateur.

**Terminé si :**

- [x] après 2 heures, une page protégée renvoie vers `/connexion`
- [x] deux navigateurs peuvent être connectés au même compte
- [x] un redémarrage du serveur ne déconnecte personne
- [x] `fermerAutresSessions` garde exactement la session courante
- [x] `fermerToutesLesSessions` ne laisse aucune ligne pour cet utilisateur

#### A5. Protection des pages et retour vers la page demandée

**Fichiers :** `src/middlewares/auth.middleware.js`, `src/app.js`,
`src/routes/account.routes.js`
**Routes :** toutes les pages protégées (`/espace`, `/mot-de-passe`)
**Questions :** Q8

**Étapes :**

1. Écrire `exigerConnexion` : sans `req.session.userId`, mémoriser l’adresse
   demandée dans `req.session.retour` puis rediriger vers `/connexion`.
2. N’accepter que les adresses internes : commencer par `/`, refuser `//` et
   `/\` (protection contre les redirections ouvertes).
3. Si `userId` existe mais que le compte a disparu : détruire la session et
   rediriger vers `/connexion`.
4. Écrire `chargerUtilisateur` et le monter dans `app.js` pour alimenter
   `res.locals.utilisateur` (menu, espace client).
5. Utiliser `exigerConnexion` sur `/espace` (et le prévoir pour `/mot-de-passe`).

**Pièges de sécurité :**

- ne pas accepter `?retour=` directement depuis l’URL sans contrôle ;
- ne pas mettre le hash dans `res.locals` ;
- ne pas révéler si le compte existe quand la session est orpheline ;
- l’ordre des middlewares compte : charger l’utilisateur après la session.

**Terminé si :**

- [x] `/espace` sans session → `302` vers `/connexion`
- [x] après connexion, retour à `/espace`
- [x] `?retour=//example.com` et `?retour=https://example.com` sont ignorés
- [x] le menu affiche « Mon compte » / « Se déconnecter » connecté, et
      « Se connecter » / « Créer un compte » déconnecté
- [x] un `userId` pointant vers un compte supprimé déconnecte proprement

#### A6. Déconnexion

**Fichiers :** `src/routes/auth.routes.js`, `src/services/session.service.js`,
`src/middlewares/error.middleware.js` (en-têtes), `src/app.js`
**Routes :** `POST /deconnexion`
**Questions :** Q12

**Étapes :**

1. Détruire la session en base (`req.session.destroy`).
2. Effacer le cookie `cyclofix.sid` avec les mêmes attributs (`path: '/'`).
3. Rediriger en `302` vers `/connexion?deconnecte=1` (« Vous êtes déconnecté »).
4. Ajouter `Cache-Control: no-store` sur les pages protégées et sur la réponse
   de déconnexion, pour empêcher le retour arrière par le cache.

**Pièges de sécurité :**

- supprimer le cookie sans détruire la session laisse une session valide en base ;
- une page protégée mise en cache peut être réaffichée après déconnexion ;
- ne pas utiliser un lien GET pour déconnecter (préchargement du navigateur) ;
- ne pas oublier `SameSite` et `Secure` en production.

**Terminé si :**

- [x] après déconnexion, `/espace` renvoie vers `/connexion`
- [x] la ligne `session` a disparu de la base
- [x] le bouton « Précédent » ne réaffiche pas l’espace client
- [x] le message « Vous êtes déconnecté » s’affiche une fois
- [x] un ancien cookie recopié ne permet plus d’entrer

#### A7. Espace client et menu

**Fichiers :** `src/routes/account.routes.js`, `views/espace.ejs`,
`views/menu.ejs`, `views/layout.ejs`
**Routes :** `GET /espace`
**Questions :** Q6, Q20

**Étapes :**

1. Charger l’utilisateur par `req.session.userId`.
2. Afficher prénom, nom, email et date de création (format français).
3. Ajouter le lien vers `/mot-de-passe` et le bouton de déconnexion (menu).
4. Vérifier l’affichage sur un écran de téléphone (largeur 360 px).
5. Ne jamais afficher le hash ni l’identifiant de session.

**Pièges de sécurité :**

- échapper les données affichées (EJS `<%= %>`, jamais `<%- %>` pour du contenu
  utilisateur) ;
- ne pas exposer l’id interne dans l’URL ;
- ne pas mettre en cache la page.

**Terminé si :**

- [x] les quatre informations demandées sont visibles
- [x] la date est lisible en français
- [x] le bouton de déconnexion est présent sur toutes les pages
- [x] la page reste lisible à 360 px de large
- [x] aucun hash n’apparaît dans la page

#### A8. Protection CSRF

**Fichiers :** `src/middlewares/csrf.middleware.js`, `src/app.js`
**Routes :** tous les `POST` de formulaire
**Questions :** Q12, Q21 (protection transverse)

**Étapes :**

1. Vérifier que le cookie de session est bien `SameSite=Lax` (déjà fait).
2. Écrire `verifierOrigine` : comparer `Origin` (ou à défaut `Referer`) à l’hôte
   de la requête ; refuser en `403` si l’origine est absente ou étrangère sur un
   POST de formulaire.
3. Monter ce middleware sur les POST/formulaires dans `app.js`.
4. Vérifier que Swagger UI (`/api-docs`) continue de fonctionner : ses requêtes
   sont de même origine.
5. Documenter la stratégie dans ce README (§5).

**Pièges de sécurité :**

- ne pas se contenter de `SameSite` : défense en profondeur ;
- ne pas accepter une origine vide par facilité ;
- ne pas utiliser un jeton CSRF stocké en clair dans un cookie non protégé ;
- ne pas bloquer les appels Swagger de même origine.

**Terminé si :**

- [x] un POST avec `Origin: https://exemple.invalid` est refusé (403)
- [x] un POST depuis le site lui-même passe
- [x] un POST depuis Swagger UI passe
- [x] la protection est montée dans `app.js` (plus seulement écrite)

#### A9. Comptes d’exemple et documentation Swagger de ses routes

**Fichiers :** `db/seed.js`, `README.md` §4, `src/swagger/auth.docs.js`
**Routes :** celles d’Adam
**Questions :** Q21, Q23

**Étapes :**

1. Écrire `db/seed.js` : deux comptes, emails en minuscules, mots de passe
   hachés avec `hacherMotDePasse`, insertion idempotente.
2. Reporter les identifiants dans le README §4.
3. Vérifier que chaque route d’Adam figure dans `/api-docs` avec entrées,
   réponses et codes d’erreur.
4. Vérifier que `/api-docs.json` est valide.

**Pièges de sécurité :**

- ne pas mettre de vrai secret dans le dépôt ;
- ne pas écrire de mot de passe en clair en base ;
- ne pas documenter une route qui n’existe pas (et inversement).

**Terminé si :**

- [x] `npm run db:seed` crée exactement deux comptes
- [x] le relancer ne crée pas de doublons
- [x] les deux comptes permettent de se connecter
- [x] le README §4 est rempli
- [x] `/api-docs` liste toutes les routes d’Adam
- [x] `/api-docs.json` se charge sans erreur

### 6.2 Partie Valentin BEURET — mots de passe et outil du comptoir

> **Avancement : V1 à V6 terminées et vérifiées le 30 décembre 2026.** Les cases
> ci-dessous sont cochées après tests manuels (curl, base PostgreSQL recréée),
> puis lors de la vérification finale avant fusion.

#### V1. Changement de mot de passe

**Fichiers :** `src/routes/password.routes.js`, `views/mot-de-passe.ejs`,
`src/services/password.service.js` (lecture seule), `src/services/user.service.js`
(lecture seule), `src/swagger/password.docs.js`
**Routes :** `GET /mot-de-passe`, `POST /mot-de-passe`
**Questions :** Q13, Q14

**Étapes :**

1. `GET /mot-de-passe` : page protégée (`exigerConnexion` fourni par Adam),
   formulaire avec `motDePasseActuel`, `nouveauMotDePasse`,
   `confirmationNouveauMotDePasse`.
2. Vérifier le mot de passe actuel avec `verifierMotDePasse`.
3. Valider le nouveau avec `validerMotDePasse` et la double saisie.
4. Hacher avec `hacherMotDePasse`, mettre à jour via
   `mettreAJourMotDePasse(userId, hash)`.
5. Fermer les autres sessions : `fermerAutresSessions(userId, req.sessionID)`.
6. Rediriger vers `/mot-de-passe?change=1` avec une confirmation (la page
   `/espace` appartient à Adam).
7. Documenter la route.

**Pièges de sécurité :**

- vérifier le mot de passe actuel (sinon une session volée suffit) ;
- ne pas réafficher les mots de passe en cas d’erreur ;
- ne pas fermer la session courante (Q14) ;
- ne pas accepter un mot de passe non conforme ;
- ne pas journaliser les valeurs.

**Terminé si :**

- [x] sans session, `/mot-de-passe` renvoie vers `/connexion`
- [x] un mot de passe actuel faux est refusé
- [x] un nouveau mot de passe de 9 caractères est refusé
- [x] les deux saisies différentes sont refusées
- [x] après succès, l’ancien mot de passe ne fonctionne plus
- [x] l’appareil courant reste connecté, les autres sont déconnectés
- [x] la route figure dans `/api-docs`

#### V2. Fermeture des autres sessions (brique partagée)

**Fichiers :** `src/routes/password.routes.js`, `src/services/session.service.js`
(fourni par Adam)
**Routes :** utilisée par V1 et V4
**Questions :** Q14, Q19

**Étapes :**

1. Attendre d’Adam `fermerAutresSessions(utilisateurId, sidCourant)` et
   `fermerToutesLesSessions(utilisateurId)`.
2. Appeler la première après un changement de mot de passe connecté.
3. Appeler la seconde après une réinitialisation par code.
4. Tester avec deux navigateurs ouverts sur le même compte.
5. Vérifier en base que les lignes ont bien disparu.

**Pièges de sécurité :**

- ne pas se contenter de vider le cookie du navigateur courant ;
- ne pas laisser la session courante dans `fermerToutesLesSessions` après une
  réinitialisation (Q19 : le client ne doit pas être connecté) ;
- ne pas utiliser l’email comme identifiant de session.

**Terminé si :**

- [x] après V1, le second navigateur est renvoyé vers `/connexion`
- [x] après V4, plus aucune session du compte n’existe
- [x] la session courante survit à V1 mais pas à V4
- [x] les fonctions d’Adam ne sont pas dupliquées dans les fichiers de Valentin

#### V3. Mot de passe oublié : demande de code

**Fichiers :** `src/routes/password.routes.js`, `src/services/reset.service.js`,
`views/mot-de-passe-oublie.ejs`, `src/swagger/password.docs.js`
**Routes :** `GET /mot-de-passe-oublie`, `POST /mot-de-passe-oublie`
**Questions :** Q15, Q16, Q17

**Étapes :**

1. `GET` : formulaire avec un champ email.
2. Écrire `genererCode()` avec `crypto.randomInt`, 6 chiffres, zéros de tête
   conservés.
3. Écrire `creerCodeReinitialisation(email)` : si le compte existe, invalider
   l’ancien code, insérer le nouveau avec `expire_le = now() + 15 minutes`.
   Sinon, ne rien faire.
4. Dans la route, appeler cette fonction **dans tous les cas** et répondre
   toujours la même chose : « Si un compte existe avec cet email, un code a été
   créé. Appelez-nous au 03 84 00 00 00. »
5. Rediriger vers `/mot-de-passe-oublie/code`.
6. Documenter la route.

**Pièges de sécurité :**

- ne jamais afficher le code dans la réponse HTTP (c’est Karim qui le lit) ;
- ne jamais révéler l’existence du compte (message, code HTTP, temps) ;
- ne pas utiliser `Math.random()` ;
- invalider l’ancien code avant d’insérer (index unique partiel) ;
- limiter les demandes abusives sans casser la discrétion.

**Terminé si :**

- [x] la réponse est identique pour un email connu et inconnu
- [x] le code fait exactement 6 chiffres, y compris avec des zéros de tête
- [x] le code expire après 15 minutes
- [x] une nouvelle demande invalide l’ancien code
- [x] deux demandes simultanées ne créent pas deux codes actifs
- [x] aucun code n’apparaît dans la page ni dans les journaux
- [x] la route figure dans `/api-docs`

#### V4. Saisie du code et nouveau mot de passe

**Fichiers :** `src/routes/password.routes.js`, `src/services/reset.service.js`,
`views/mot-de-passe-oublie-code.ejs`, `src/swagger/password.docs.js`
**Routes :** `GET /mot-de-passe-oublie/code`, `POST /mot-de-passe-oublie/code`
**Questions :** Q17, Q19

**Étapes :**

1. `GET` : formulaire avec `email`, `code`, `nouveauMotDePasse`,
   `confirmationNouveauMotDePasse`.
2. Écrire `verifierCodeReinitialisation(email, code)` : chercher le code actif,
   refuser si expiré, utilisé, faux ou trop d’essais ; incrémenter `essais` à
   chaque échec ; comparer à temps constant.
3. En cas de refus, réafficher le formulaire avec **un seul** message, sans
   préciser lequel des cas s’applique.
4. Valider le nouveau mot de passe avec les fonctions d’Adam.
5. En cas de succès : hacher, mettre à jour, `consommerCode(codeId)`, puis
   `fermerToutesLesSessions(utilisateurId)`.
6. Rediriger vers `/connexion` avec « Mot de passe changé, connectez-vous. »,
   **sans** ouvrir de session.
7. Documenter la route.

**Pièges de sécurité :**

- message et code HTTP identiques pour code faux, expiré, utilisé, trop d’essais ;
- vérifier l’expiration côté serveur, jamais avec l’heure du navigateur ;
- un code ne sert qu’une fois (verrou de ligne ou mise à jour conditionnelle) ;
- ne pas laisser une session ouverte après la réinitialisation ;
- ne pas révéler l’email du compte dans l’URL.

**Terminé si :**

- [x] code faux, expiré, déjà utilisé et 6e essai donnent le même refus
- [x] le 6e essai est refusé même avec le bon code
- [x] un code ne peut servir qu’une fois
- [x] après succès, l’ancien mot de passe ne fonctionne plus
- [x] le client arrive sur `/connexion` sans être connecté
- [x] toutes les sessions du compte ont été supprimées
- [x] la route figure dans `/api-docs`

#### V5. Outil du comptoir de Karim

**Fichiers :** `src/routes/counter.routes.js`, `src/services/counter.service.js`,
`src/middlewares/counterKey.middleware.js`, `src/swagger/password.docs.js`
**Routes :** `GET /api/comptoir/code?email=...`
**Questions :** Q18, Q21

**Étapes :**

1. Écrire `cleComptoirValide(cleFournie)` : comparaison à temps constant avec
   `config.cleComptoir`, après contrôle de longueur.
2. Écrire `exigerCleComptoir` : en-tête `X-Cle-Comptoir` absent ou faux → `401`
   JSON avec « Clé du comptoir invalide. » ; sinon `next()`.
3. Écrire `lireCodePourComptoir(email)` : normaliser l’email, renvoyer le code
   actif et son heure de fin, ou `null`.
4. Brancher la route : middlewares puis handler ; `400` si email absent,
   `404` si aucun code actif, `200` avec `{ email, code, expireLe }`.
5. Vérifier l’utilisation depuis `/api-docs` avec le bouton **Authorize**
   (schéma `cleComptoir`).
6. Ne jamais renvoyer d’autre donnée (pas d’id, pas de hash).

**Pièges de sécurité :**

- la clé vient uniquement de `.env` (`CLE_COMPTOIR`), jamais du code ni de l’URL ;
- ne pas journaliser la clé ni le code ;
- ne pas laisser passer une requête sans clé (réponse `401` avant tout accès à
  la base) ;
- message d’erreur unique, sans indice ;
- ne pas renvoyer un code expiré ou déjà utilisé.

**Terminé si :**

- [x] sans en-tête → `401`
- [x] avec une mauvaise clé → `401`, même message
- [x] avec la bonne clé et un code actif → `200` avec code + `expireLe`
- [x] un email sans code actif → `404` sans révéler autre chose
- [x] un code expiré n’est pas renvoyé
- [x] l’outil fonctionne depuis Swagger UI
- [x] la clé et le code n’apparaissent dans aucun journal

#### V6. Configuration Swagger générale

**Fichiers :** `src/swagger/index.js`, `src/swagger/password.docs.js`,
`src/app.js` (montage déjà fait)
**Routes :** `/api-docs`, `/api-docs.json`
**Questions :** Q21

**Étapes :**

1. Vérifier le titre, la version, la description et les serveurs.
2. Vérifier les deux schémas de sécurité : `sessionCookie` et `cleComptoir`.
3. Vérifier que les chemins des deux fichiers sont fusionnés sans doublon.
4. Vérifier que chaque route recevant ou renvoyant des données est décrite.
5. Compléter les schémas des routes de Valentin au fur et à mesure.

**Pièges de sécurité :**

- ne pas mettre de clé réelle dans la documentation ni dans un exemple ;
- ne pas documenter des routes inexistantes ;
- l’ordre de montage compte : `/api-docs` avant le 404.

**Terminé si :**

- [x] `/api-docs` s’affiche dans le navigateur
- [x] `/api-docs.json` est un JSON valide
- [x] toutes les routes du projet y figurent
- [x] le bouton Authorize accepte la clé du comptoir
- [x] aucun secret réel n’est présent dans les fichiers de documentation

---

## 7. Contrat commun

Cette section est la référence en cas de doute. **Ne pas modifier une signature
sans accord écrit des deux personnes** (message dans la pull request).

### 7.1 Contenu de la session

Toute session connectée contient exactement :

```js
req.session.userId = 42;        // number, id dans utilisateurs
req.session.retour = '/espace'; // string | undefined, adresse interne à rejoindre après connexion
```

- nom du cookie : `cyclofix.sid` (`config.session.nomCookie`) ;
- table : `session` (connect-pg-simple), clé `sid` ;
- durée : 2 heures, **non prolongée** (`rolling: false`) ;
- aucune autre clé sans accord (pas d’email, pas de nom, pas de rôle) ;
- `retour` n’est mémorisé que s’il s’agit d’une adresse **interne** (commence
  par `/`, sans `//` ni `/\`), et il disparaît à la régénération de session.

Les messages de déconnexion (« Vous êtes déconnecté ») et de succès d’une
réinitialisation (« Mot de passe changé, connectez-vous. ») ne passent **pas**
par la session — elle est déjà détruite — mais par l’URL de redirection :
`/connexion?deconnecte=1` et `/connexion?motDePasseChange=1`.

Ces valeurs sont lisibles dans `session.sess` en JSON, d’où la recherche
`(sess->>'userId')` dans `session.service.js`.

### 7.2 Signatures partagées

#### `src/services/password.service.js` — Adam fournit à Valentin

```js
validerMotDePasse(motDePasse)              // -> { valide: boolean, message: string|null }
hacherMotDePasse(motDePasse)               // -> Promise<string> (hash bcrypt)
verifierMotDePasse(motDePasse, hash)       // -> Promise<boolean>
hashFactice()                              // -> string (hash leurre pour Q7)
```

#### `src/services/user.service.js` — Adam fournit à Valentin

```js
normaliserEmail(email)                     // -> string (trim + minuscules)
trouverParEmail(email)                     // -> Promise<user|null> (avec mot_de_passe_hash)
trouverParId(id)                           // -> Promise<user|null> (sans hash)
creerUtilisateur({ prenom, nom, email, motDePasseHash }) // -> Promise<user>
mettreAJourMotDePasse(id, motDePasseHash)  // -> Promise<boolean>
```

`creerUtilisateur` rejette avec une erreur PostgreSQL `code === '23505'` si
l’email existe déjà ; la route traduit en Q4.

#### `src/services/session.service.js` — Adam fournit à Valentin

```js
regenererSession(req)                      // -> Promise<void>
detruireSession(req)                       // -> Promise<void>
fermerAutresSessions(utilisateurId, sid)   // -> Promise<number>
fermerToutesLesSessions(utilisateurId)     // -> Promise<number>
compterSessionsActives(utilisateurId)      // -> Promise<number>
```

#### `src/services/reset.service.js` — Valentin fournit à Adam / au comptoir

```js
genererCode()                              // -> string (6 chiffres)
invaliderCodesActifs(utilisateurId)        // -> Promise<void>
creerCodeReinitialisation(email)           // -> Promise<{ code, expireLe }|null>
verifierCodeReinitialisation(email, code)  // -> Promise<{ ok: true, utilisateurId, codeId } | { ok: false, raison }>
consommerCode(codeId)                      // -> Promise<boolean> (false : code déjà consommé)
trouverCodeActif(email)                    // -> Promise<{ code, expireLe }|null>
```

#### `src/services/counter.service.js` — Valentin

```js
cleComptoirValide(cleFournie)              // -> boolean
lireCodePourComptoir(email)                // -> Promise<{ email, code, expireLe }|null>
```

#### Middlewares

```js
exigerConnexion(req, res, next)            // Adam : protège une page
chargerUtilisateur(req, res, next)         // Adam : res.locals.utilisateur
verifierOrigine(req, res, next)            // Adam : CSRF
exigerCleComptoir(req, res, next)          // Valentin : clé du comptoir
```

### 7.3 Noms des champs de formulaire

Ces noms sont un contrat : les vues et les routes doivent les utiliser tels quels.

| Formulaire | Champs |
|---|---|
| Inscription | `prenom`, `nom`, `email`, `motDePasse`, `confirmationMotDePasse` |
| Connexion | `email`, `motDePasse` |
| Changement | `motDePasseActuel`, `nouveauMotDePasse`, `confirmationNouveauMotDePasse` |
| Demande de code | `email` |
| Saisie du code | `email`, `code`, `nouveauMotDePasse`, `confirmationNouveauMotDePasse` |

### 7.4 Messages et réponses fixés par le sujet

| Cas | Réponse |
|---|---|
| Doublon à l’inscription (Q4) | « Un compte existe déjà avec cet email. » |
| Connexion refusée (Q7) | « Email ou mot de passe incorrect. » (`401`) |
| Demande de code (Q16) | « Si un compte existe avec cet email, un code a été créé. Appelez-nous au 03 84 00 00 00. » |
| Déconnexion (Q12) | « Vous êtes déconnecté » |
| Réinitialisation réussie (Q19) | « Mot de passe changé, connectez-vous. » |
| Route non écrite (squelette, ne s’applique plus au rendu) | `501`, corps `À faire` |
| Clé du comptoir refusée | `401`, `{ "erreur": "Clé du comptoir invalide." }` |

### 7.5 Qui fournit quoi

**Adam fournit à Valentin :**

- la validation et le hachage des mots de passe (V1 et V4 en dépendent) ;
- la lecture et la mise à jour d’un utilisateur ;
- la fermeture des sessions (V2) ;
- `exigerConnexion`, le gabarit, le menu et les classes CSS ;
- le nom du cookie et le format de la session.

**Valentin fournit à Adam :**

- la création et la vérification des codes ;
- l’API du comptoir et sa clé ;
- la configuration Swagger générale (les deux fichiers de chemins y sont fusionnés) ;
- les pages de mot de passe, liées depuis `/connexion` et `/espace`.

**Règles de branchement :**

- pendant le développement, une route non écrite gardait `aFaire()` : on ne
  branchait **pas** une route à moitié faite ;
- une vue n’était branchée que lorsque sa route fonctionnait ;
- Swagger était mis à jour dans la même pull request que la route ;
- au rendu, ces règles sont vérifiées : plus aucun `aFaire()` n’est monté.

---

## 8. Git

### 8.1 Mise en place

1. Le dépôt **public** existe : <https://github.com/AdamBa-25/Cyclofix-project>.
   Valentin y est ajouté comme collaborateur (Settings › Collaborators › Add people).
2. Les deux branches de travail existent déjà en local et sur GitHub :
   `Adam` et `Val`, créées depuis `main`.
3. Chacun clone le dépôt et configure son identité :

```bash
git clone https://github.com/AdamBa-25/Cyclofix-project.git
cd Cyclofix-project
git config user.name "Prénom Nom"
git config user.email "adresse@example.fr"
```

4. Vérifier que `node_modules/`, `.env` et `sujet/` ne sont jamais suivis :

```bash
git status --ignored
```

### 8.2 Deux branches, une par personne

Le principe est volontairement simple : **une branche par personne**, pas une
branche par tâche.

```bash
# Adam
git checkout Adam

# Valentin
git checkout Val
```

Chacun travaille et pousse sur sa branche :

```bash
git add .
git commit -m "feat(inscription): valider les champs obligatoires"
git push
```

De temps en temps, récupérer ce qui a été fusionné dans `main` :

```bash
git checkout Adam   # ou Val
git merge main
```

Règle : **ne jamais travailler directement sur `main`**. `main` ne reçoit que
des fusions relues.

### 8.3 Commits réguliers

- petits commits, un par étape terminée ;
- message à l’impératif, en français, préfixé :

```text
feat(inscription): valider les champs obligatoires
feat(session): fermer les autres sessions après changement
fix(connexion): égaliser le temps de réponse
docs(swagger): décrire /api/comptoir/code
```

- ne jamais commiter `.env`, un mot de passe réel, `node_modules/` ou `sujet/` ;
- commiter au moins une fois par demi-journée travaillée.

### 8.4 Fusion dans `main` et relecture

Aux points d’intégration (voir §9), et au plus tard avant le rendu :

1. Pousser sa branche : `git push`.
2. Ouvrir une pull request `Adam → main` ou `Val → main`, avec une description
   courte : ce qui est fait, ce qui reste, comment tester.
3. **L’autre personne relit** : au moins un commentaire ou une approbation ;
   elle vérifie les pièges de sécurité listés dans la tâche.
4. Corriger, puis fusionner sur GitHub (bouton **Merge pull request**).
5. Récupérer la fusion en local : `git checkout main && git pull`.

Avant le rendu, les deux branches doivent être fusionnées dans `main` :

```bash
git checkout main
git pull
git merge Adam -m "merge: partie Adam"
git merge Val -m "merge: partie Valentin"
git push
```

Si un conflit apparaît, c’est le signe que deux personnes ont touché le même
fichier : le résoudre ensemble, puis relancer `npm start` et vérifier
`/api-docs` avant de pousser.

Historique attendu sur GitHub : `main`, `Adam` et `Val`, avec des commits des
deux personnes et des pull requests fusionnées.

---

## 9. Planning du 28 au 31 décembre

| Date | Matin | Après-midi | Soir |
|---|---|---|---|
| **lundi 28** | Lire les deux documents, dépôt prêt, base installée | Vérifier le squelette, créer les branches `Adam` et `Val` | A1 (services partagés) livré par Adam ; V3 (demande de code) commencé |
| **mardi 29** | Adam : A2 + A3 ; Valentin : V3 + V5 | **Première intégration à 14 h** : fusionner les branches qui compilent, vérifier `/api-docs` | Adam : A5 + A6 ; Valentin : V4 ; **intégration à 18 h** |
| **mercredi 30** | **Tests croisés** : Valentin teste A2/A3/A6, Adam teste V1/V4/V5 | Corriger les écarts, A8 (CSRF), V2, documentation Swagger complète | Adam : A9 (seed) ; Valentin : V6 ; relire les pull requests |
| **jeudi 31** | **Marge** : tests de sécurité (messages, temps, sessions, redirections) | Finaliser le README (§4, §5), vérifier l’installation depuis zéro | Dernière vérification, dépôt public, lien sur la plateforme **avant 23 h 59** |

Points de contrôle :

- **29/12, 14 h** : première intégration. Le serveur démarre, `/api-docs`
  s’affiche, au moins l’inscription **ou** la demande de code fonctionne de bout
  en bout.
- **30/12** : tests croisés. Chacun teste le travail de l’autre avec les cases
  à cocher de la §6, sur une base recréée (`npm run db:init`).
- **31/12** : marge. Aucune nouvelle fonctionnalité ce jour-là : uniquement des
  corrections, la documentation et la vérification finale.

Test d’installation finale (à refaire sur un dossier propre, sans `.env`) :

```bash
git clone https://github.com/AdamBa-25/Cyclofix-project.git /tmp/verif-cyclo
cd /tmp/verif-cyclo
npm install
cp .env.example .env      # puis renseigner les 4 variables
npm run db:init
npm start
```

Attendu : le serveur écoute, `/api-docs` répond, les pages de mot de passe
s’affichent et le parcours complet fonctionne.

---

## 10. Livraison

### 10.1 État final du dépôt

- [x] serveur Express qui démarre (EJS, statique, formulaires, JSON, 404, 500)
- [x] connexion PostgreSQL et schéma des trois tables
- [x] Swagger UI sur `/api-docs` et JSON valide sur `/api-docs.json`
- [x] squelette des vues, du CSS, des routes, services et middlewares
- [x] contrat commun et répartition écrits
- [x] **partie d’Adam (A1 à A9)** : validation et hachage bcrypt, inscription,
      connexion, sessions en base, protection des pages, déconnexion, espace
      client et menu, protection CSRF, comptes d’exemple, Swagger de ses routes
- [x] **partie de Valentin (V1 à V6)** : changement de mot de passe, fermeture
      des sessions, mot de passe oublié par code, outil du comptoir, Swagger
      général
- [x] lien « Mot de passe oublié » sur la page de connexion
- [x] retrait des mentions « à faire » dans les pages et dans le démarrage
- [x] branches `Adam` et `Val` fusionnées dans `main`
- [x] aucune route ne répond plus `501` ; plus aucun `aFaire()` n’est monté
- [x] parcours vérifiés de bout en bout sur une base recréée
      (`npm run db:init`, `npm run db:seed`)

### 10.2 Vérification finale

Sur une base vide, dans un dossier propre :

```bash
npm install
cp .env.example .env      # renseigner PORT, DATABASE_URL, SESSION_SECRET, CLE_COMPTOIR
npm run db:init
npm run db:seed
npm start
```

Contrôles rapides :

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api-docs.json
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/mot-de-passe-oublie
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/espace
# attendu : 200, 200, 200, 302 (redirection vers /connexion)
```

Parcours à refaire dans le navigateur :

1. **Inscription** avec un email neuf → arrivée directe sur `/espace`.
2. **Déconnexion** → message « Vous êtes déconnecté ».
3. **Connexion** avec `paul.martin@example.fr` / `MotDePasse1`.
4. **Changement de mot de passe** depuis `/mot-de-passe` → confirmation, puis
   reconnexion avec le nouveau mot de passe.
5. **Mot de passe oublié** : demander un code, le lire avec l’outil du comptoir
   (`/api-docs`, bouton **Authorize**, `GET /api/comptoir/code`), puis saisir le
   code sur `/mot-de-passe-oublie/code`.
6. Vérifier qu’après une réinitialisation, l’ancien mot de passe ne fonctionne
   plus et que le client n’est pas connecté automatiquement.

Sécurité (déjà vérifiée le 30 décembre 2026) :

- un POST avec `Origin: https://exemple.invalid` reçoit `403` ;
- `/api/comptoir/code` sans clé ou avec une mauvaise clé reçoit `401` ;
- un code faux, expiré, déjà utilisé ou au-delà de 5 essais est refusé de la
  même façon ;
- un changement de mot de passe ferme les autres sessions ;
- `/espace` sans session redirige vers `/connexion` ;
- le retour arrière du navigateur ne réaffiche pas l’espace client après
  déconnexion (`Cache-Control: no-store`).

### 10.3 Choix assumés pour le rendu

Ces points sont volontaires et documentés ; ils ne bloquent pas le rendu :

- les codes de réinitialisation sont stockés **en clair** : c’est nécessaire pour
  que Karim puisse les lire avec l’outil du comptoir (Q18) ; ils expirent en
  15 minutes et ne servent qu’une fois ;
- les **demandes** de code ne sont pas limitées : c’est le plafond de 5 essais
  par code qui protège la réinitialisation ;
- aucun JavaScript client n’est utilisé : toutes les pages sont rendues par le
  serveur (Q20) ;
- la clé du comptoir vient uniquement de `.env` ; elle n’est jamais écrite dans
  le code, l’URL ou les journaux ;
- l’installation de démonstration utilise les deux comptes de la §4.

### 10.4 Fusion finale

La fusion a été faite dans cet ordre : `Adam → main`, puis `Val → main`. Les
deux branches de travail pointent désormais sur le même historique que `main`
(ou en sont un ancêtre), et `main` est la branche à rendre.

```bash
git checkout main
git pull origin main
git status        # arbre de travail propre
git log --oneline --graph -10
```

Si une correction de dernière minute est nécessaire, la faire sur une branche,
ouvrir une pull request relue par l’autre personne, puis refusionner dans `main`.
Ne jamais pousser de `.env`, de `node_modules/` ou du dossier `sujet/`.

---

## Rappel de l’état actuel

Toutes les cases de la §10.1 sont cochées : le dépôt est prêt à être rendu sur
la plateforme, avec `main` comme branche par défaut et le README comme guide
d’installation et de vérification.
