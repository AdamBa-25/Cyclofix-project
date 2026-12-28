'use strict';

// Application Express (infrastructure, propriétaire : Adam BAJIC).
// Aucune fonctionnalité métier ici : uniquement le câblage.

const path = require('node:path');
const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const pool = require('./db');
const openapi = require('./swagger');
const { pageIntrouvable, erreurServeur } = require('./middlewares/error.middleware');
const { chargerUtilisateur } = require('./middlewares/auth.middleware');
const { verifierOrigine } = require('./middlewares/csrf.middleware');

const publicRoutes = require('./routes/public.routes');
const authRoutes = require('./routes/auth.routes');
const accountRoutes = require('./routes/account.routes');
const passwordRoutes = require('./routes/password.routes');
const counterRoutes = require('./routes/counter.routes');

const app = express();

app.disable('x-powered-by');
if (config.estEnProduction) {
  // Derrière un reverse proxy (HTTPS) en production : nécessaire pour le cookie « secure ».
  app.set('trust proxy', 1);
}

// Vues EJS : views/layout.ejs reçoit { contenu, titre } et inclut views/<contenu>.ejs.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

// Lecture des formulaires HTML et des corps JSON (taille bornée).
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(express.json({ limit: '32kb' }));

// Fichiers statiques (CSS uniquement pour l'instant).
app.use(
  '/static',
  express.static(path.join(__dirname, '..', 'public'), {
    maxAge: config.estEnProduction ? '7d' : 0,
  })
);

// Sessions en base PostgreSQL (Q9, Q10, Q11) : survivent à un redémarrage.
// Cookie : HttpOnly, SameSite=Lax, 2 heures NON prolongées (rolling: false).
app.use(
  session({
    store: new PgSession({
      pool,
      tableName: config.session.table,
      createTableIfNotExists: false, // la table est créée par db/schema.sql
      pruneSessionInterval: 15 * 60, // purge des sessions expirées, en secondes
    }),
    name: config.session.nomCookie,
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    rolling: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.estEnProduction,
      maxAge: config.session.dureeMs,
      path: '/',
    },
  })
);

// Q6, Q8, Q20 : alimente res.locals.utilisateur (menu, espace client).
// Monté juste après la session : aucun accès protégé n'est laissé ouvert.
app.use(chargerUtilisateur);

// Q21 : protection CSRF — vérification de l'origine sur chaque POST/PUT/PATCH/DELETE.
app.use(verifierOrigine);

// Routes. Les pages non écrites répondent encore 501 « À faire ».
app.use('/', publicRoutes);
app.use('/', authRoutes);
app.use('/', accountRoutes);
app.use('/', passwordRoutes);
app.use('/api', counterRoutes);

// Documentation OpenAPI / Swagger UI (Q21).
app.get('/api-docs.json', (req, res) => {
  res.json(openapi);
});
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    customSiteTitle: 'Cyclo’Fix — API',
    swaggerOptions: { persistAuthorization: true },
  })
);

// 404 puis 500.
app.use(pageIntrouvable);
app.use(erreurServeur);

module.exports = app;
