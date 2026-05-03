# Rapport Technique — Application Web Sécurisée de Gestion de Tâches

**Institut Supérieur des Langues Appliquées et d'Informatique de Béja (ISLAIB)**
**Module : Sécurité des Applications Web**
**Année universitaire : 2025/2026**
**Groupe : 1ère MIDS / SEIoT**

---

## Table des Matières

1. [Présentation du projet](#1-présentation-du-projet)
2. [Choix techniques](#2-choix-techniques)
3. [Conception](#3-conception)
4. [Mesures de sécurité mises en œuvre](#4-mesures-de-sécurité-mises-en-œuvre)
5. [Tests réalisés](#5-tests-réalisés)
6. [Guide d'installation et d'exécution](#6-guide-dinstallation-et-dexécution)
7. [Conclusion](#7-conclusion)

---

## 1. Présentation du projet

### 1.1. Titre

**Secure Task Manager** — Application web sécurisée de gestion de tâches utilisateurs (pile PERN).

### 1.2. Objectif général

Ce projet a pour objectif de concevoir et de développer une application web permettant à des utilisateurs authentifiés de gérer leurs tâches personnelles, en intégrant dès la conception un ensemble complet de mesures de sécurité couvrant : l'authentification, l'autorisation, la protection contre les injections SQL, la protection contre les attaques XSS, la gestion sécurisée des sessions, la validation des entrées et la journalisation des actions sensibles.

L'objectif pédagogique est de démontrer que la sécurité n'est pas une étape ajoutée en fin de développement, mais une composante architecturale intégrée à chaque couche de l'application.

### 1.3. Description fonctionnelle

L'application offre deux niveaux d'accès :

**Utilisateur standard :**

- Inscription et connexion sécurisées
- Déconnexion
- Modification des informations du profil
- Création, consultation, modification et suppression de tâches personnelles
- Marquage d'une tâche comme terminée ou non terminée

**Administrateur :**

- Consultation de la liste des utilisateurs inscrits
- Désactivation ou suppression de comptes utilisateurs
- Consultation des journaux d'activité (logs)
- Accès exclusif aux routes protégées d'administration

---

## 2. Choix techniques

### 2.1. Technologies utilisées

| Couche                         | Technologie             | Version             |
| ------------------------------ | ----------------------- | ------------------- |
| Frontend                       | React + Vite            | React 18            |
| Style                          | Tailwind CSS            | v4                  |
| Communication HTTP côté client | Axios                   | —                   |
| Navigation client              | React Router            | v6                  |
| Backend                        | Node.js + Express.js    | Node 20 / Express 4 |
| Base de données                | PostgreSQL              | 15                  |
| Accès base de données          | `pg` (node-postgres)    | —                   |
| Authentification               | JWT (JSON Web Tokens)   | —                   |
| Hachage de mots de passe       | bcryptjs                | —                   |
| Sécurité HTTP                  | helmet                  | —                   |
| Limitation de débit            | express-rate-limit      | —                   |
| Validation des entrées         | express-validator       | —                   |
| Gestion des cookies            | cookie-parser           | —                   |
| CORS                           | cors                    | —                   |
| Variables d'environnement      | dotenv                  | —                   |
| Conteneurisation               | Docker + Docker Compose | —                   |

### 2.2. Justification des choix

**React + Vite** a été retenu pour le frontend en raison de sa popularité, de son écosystème mature et de sa protection XSS intégrée par défaut (échappement automatique des données dans le JSX).

**Node.js + Express.js** constitue un environnement backend léger, modulable, et très adapté au développement d'API REST sécurisées grâce à son riche écosystème de middlewares de sécurité.

**PostgreSQL** a été choisi comme système de gestion de base de données pour sa robustesse, son support avancé des types de données (notamment UUID), et sa compatibilité avec les requêtes paramétrées via `pg`.

**`pg` (node-postgres)** a été préféré à un ORM tel que Prisma pour conserver un contrôle direct sur les requêtes SQL, faciliter la compréhension des requêtes préparées, et ainsi mieux illustrer les mécanismes de protection contre les injections SQL.

**JWT stockés dans des cookies HttpOnly** ont été choisis en lieu et place du stockage dans `localStorage` pour éviter l'accès aux tokens depuis JavaScript côté client, réduisant ainsi le risque de vol de token via XSS.

**Docker Compose** permet de garantir un environnement d'exécution cohérent et reproductible pour les trois services (frontend, backend, base de données), indépendamment de la machine hôte.

---

## 3. Conception

### 3.1. Acteurs du système

| Acteur                          | Description                                                                   |
| ------------------------------- | ----------------------------------------------------------------------------- |
| **Utilisateur non authentifié** | Peut accéder aux pages d'inscription et de connexion uniquement               |
| **Utilisateur authentifié**     | Accède à son tableau de bord et gère ses propres tâches                       |
| **Administrateur**              | Dispose de tous les droits utilisateur + accès à l'interface d'administration |

### 3.2. Schéma de la base de données

#### Table `users`

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY,
  firstname       TEXT NOT NULL,
  lastname        TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  role            TEXT DEFAULT 'user',
  status          TEXT DEFAULT 'active',
  failed_attempts INT DEFAULT 0,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Table `tasks`

```sql
CREATE TABLE tasks (
  id          UUID PRIMARY KEY,
  user_id     UUID REFERENCES users(id),
  title       TEXT NOT NULL,
  description TEXT,
  completed   BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Table `logs`

```sql
CREATE TABLE logs (
  id          UUID PRIMARY KEY,
  user_id     UUID REFERENCES users(id),
  action      TEXT NOT NULL,
  ip_address  TEXT,
  details     TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3.3. Architecture générale de l'application

```
React Frontend (port 5173)
         |
         | HTTP (Axios)
         v
Express REST API (port 5000)
         |
         | node-postgres (pg)
         v
PostgreSQL Database (port 5454)
```

Chaque requête entrante passe par une chaîne de middlewares avant d'atteindre le contrôleur :

```
Requête HTTP
     ↓
helmet (sécurité headers)
     ↓
cors (contrôle origines)
     ↓
express-rate-limit (limitation de débit)
     ↓
cookie-parser
     ↓
express-validator (validation entrées)
     ↓
requireAuth (vérification JWT)
     ↓
requireAdmin (si route admin)
     ↓
Contrôleur (logique métier)
     ↓
Couche queries (pg — requêtes préparées)
     ↓
PostgreSQL
```

### 3.4. Organisation du code

```
project/
├── client/
│   └── src/
│       ├── pages/         # Pages React (Login, Register, Dashboard…)
│       ├── components/    # Composants réutilisables
│       ├── services/      # Appels API via Axios
│       ├── context/       # Contexte d'authentification
│       ├── hooks/         # Hooks personnalisés
│       └── utils/         # Utilitaires
│
├── server/
│   ├── config/            # Configuration base de données (pool pg)
│   ├── controllers/       # Logique de traitement des requêtes
│   ├── routes/            # Définition des routes Express
│   ├── middleware/        # requireAuth, requireAdmin, gestion erreurs
│   ├── validators/        # Règles de validation express-validator
│   ├── services/          # Logique métier
│   ├── queries/           # Requêtes SQL paramétrées
│   ├── utils/             # Fonctions utilitaires (JWT, logs…)
│   ├── logs/              # Fichiers de logs
│   └── app.js             # Point d'entrée du serveur
│
├── database/
│   ├── schema.sql         # Script de création des tables
│   └── seed.sql           # Données initiales (admin par défaut)
│
├── docker-compose.yml
└── .env
```

### 3.5. Flux d'authentification

```
1. L'utilisateur soumet le formulaire de connexion
2. Validation des entrées côté serveur (express-validator)
3. Vérification de l'email en base (requête paramétrée)
4. Comparaison du mot de passe avec bcryptjs
5. Si valide → génération d'un JWT signé
6. JWT envoyé via Set-Cookie (HttpOnly, Secure, SameSite=Strict)
7. Enregistrement de l'événement dans la table logs
```

---

## 4. Mesures de sécurité mises en œuvre

### 4.1. Sécurisation des mots de passe

Les mots de passe ne sont jamais stockés en clair. Lors de l'inscription, le mot de passe est haché avec **bcryptjs** avant insertion en base de données :

```js
const saltRounds = 12;
const password_hash = await bcrypt.hash(password, saltRounds);
```

Lors de la connexion, la comparaison se fait exclusivement via `bcrypt.compare()`, sans jamais récupérer le mot de passe en clair. Les messages d'erreur retournés à l'utilisateur restent volontairement génériques (`"Identifiants incorrects"`) afin de ne pas révéler si c'est l'email ou le mot de passe qui est erroné.

Le champ `failed_attempts` dans la table `users` permet de suivre les tentatives échouées et d'appliquer une politique de blocage.

### 4.2. Protection contre les injections SQL

Toutes les interactions avec la base de données passent exclusivement par des **requêtes paramétrées** via `pg`. Aucune concaténation de données utilisateur dans les requêtes SQL n'est tolérée.

Exemple type utilisé dans l'application :

```js
// Correct — requête paramétrée
const result = await pool.query("SELECT * FROM users WHERE email = $1", [
  email,
]);

// Interdit — concaténation directe
// const result = await pool.query(`SELECT * FROM users WHERE email = '${email}'`);
```

Cette approche garantit que même des entrées malveillantes telles que `' OR 1=1 --` sont traitées comme de simples données et non comme du code SQL exécutable.

### 4.3. Validation des entrées utilisateur

Toute donnée issue des formulaires est validée **côté serveur** via **express-validator** avant tout traitement. La validation porte sur :

| Champ          | Règles appliquées                          |
| -------------- | ------------------------------------------ |
| Email          | Format RFC valide, normalisé               |
| Mot de passe   | Longueur minimale 8 caractères, complexité |
| Titre de tâche | Non vide, longueur maximale                |
| Description    | Longueur maximale, caractères autorisés    |

Les données invalides sont rejetées avec un message d'erreur approprié, sans révéler d'informations internes sur le système.

```js
(body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }),
  body("title").notEmpty().trim().escape());
```

> **Principe** : la validation côté frontend (React) n'est qu'une aide à l'expérience utilisateur et ne remplace en aucun cas la validation côté serveur.

### 4.4. Protection contre les attaques XSS (Cross-Site Scripting)

Plusieurs couches de protection contre les XSS sont mises en place :

**React (côté client)** : par conception, React échappe automatiquement toutes les valeurs insérées dans le JSX via `{}`. Les données utilisateurs ne sont jamais injectées via `dangerouslySetInnerHTML`.

**`express-validator`** : la directive `.escape()` est appliquée sur les champs textuels pour neutraliser les caractères HTML spéciaux (`<`, `>`, `"`, `&`) avant traitement.

**`helmet`** : ce middleware configure automatiquement les en-têtes HTTP de sécurité, notamment `Content-Security-Policy`, `X-XSS-Protection` et `X-Content-Type-Options`, réduisant la surface d'attaque XSS au niveau du navigateur.

**Cookies HttpOnly** : les tokens JWT étant stockés dans des cookies `HttpOnly`, ils sont inaccessibles depuis JavaScript, ce qui empêche leur vol via une injection XSS réussie.

### 4.5. Gestion sécurisée des sessions / JWT

L'application utilise des **JSON Web Tokens (JWT)** transmis exclusivement via des **cookies HttpOnly** :

```js
res.cookie("token", jwtToken, {
  httpOnly: true, // Inaccessible depuis JavaScript
  secure: true, // HTTPS uniquement en production
  sameSite: "strict", // Protection CSRF
  maxAge: 3600000, // Expiration : 1 heure
});
```

| Propriété  | Valeur   | Objectif                                 |
| ---------- | -------- | ---------------------------------------- |
| `httpOnly` | `true`   | Empêche le vol du token via XSS          |
| `secure`   | `true`   | Transmission chiffrée uniquement (HTTPS) |
| `sameSite` | `Strict` | Protection contre les attaques CSRF      |
| `maxAge`   | 1 heure  | Expiration automatique de la session     |

Lors de la déconnexion, le cookie est supprimé côté serveur :

```js
res.clearCookie("token");
```

Un middleware `requireAuth` vérifie la validité du token JWT à chaque requête protégée.

### 4.6. Contrôle d'accès (RBAC)

L'application implémente un système de **contrôle d'accès basé sur les rôles (RBAC)** avec deux rôles : `user` et `admin`.

Le middleware `requireAuth` vérifie que le token JWT est valide et extrait l'identité de l'utilisateur :

```js
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded;
next();
```

Le middleware `requireAdmin` vérifie en plus que le rôle est `admin` :

```js
if (req.user.role !== "admin") {
  return res.status(403).json({ message: "Accès refusé" });
}
```

Les contrôleurs de tâches vérifient systématiquement que `task.user_id === req.user.id` avant toute opération de lecture, modification ou suppression, empêchant ainsi tout accès aux tâches d'un autre utilisateur.

> **Règle fondamentale** : toutes les vérifications d'accès sont effectuées côté serveur. Masquer un lien dans l'interface ne constitue pas une mesure de sécurité suffisante.

### 4.7. Protection des formulaires (CSRF)

La protection contre les attaques **Cross-Site Request Forgery (CSRF)** repose sur deux mécanismes complémentaires :

- **Cookies `SameSite=Strict`** : le navigateur n'envoie le cookie que pour des requêtes originaires du même site, bloquant les requêtes forgées depuis des sites tiers.
- **Vérification de l'en-tête `Origin`** : le middleware CORS est configuré pour n'accepter que les requêtes provenant de l'origine autorisée du frontend.

### 4.8. Protection contre le brute-force (Rate Limiting)

Le middleware **express-rate-limit** est configuré sur les routes d'authentification pour limiter le nombre de tentatives de connexion :

```js
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Fenêtre de 15 minutes
  max: 10, // Maximum 10 tentatives
  message: "Trop de tentatives. Réessayez dans 15 minutes.",
});
```

Le champ `failed_attempts` en base de données permet également de surveiller et de bloquer les comptes après un nombre excessif d'échecs.

### 4.9. Sécurisation des en-têtes HTTP

Le middleware **helmet** configure automatiquement une série d'en-têtes HTTP renforçant la sécurité :

| En-tête                           | Protection assurée                      |
| --------------------------------- | --------------------------------------- |
| `Content-Security-Policy`         | Prévention XSS et injections de contenu |
| `X-Content-Type-Options: nosniff` | Empêche le MIME sniffing                |
| `X-Frame-Options: DENY`           | Protection contre le clickjacking       |
| `Strict-Transport-Security`       | Force HTTPS en production               |
| `X-XSS-Protection`                | Protection XSS des anciens navigateurs  |

### 4.10. Journalisation (Logging)

Un système de journalisation des actions sensibles est intégré via la table `logs`. Les événements enregistrés sont :

| Événement               | Données enregistrées                     |
| ----------------------- | ---------------------------------------- |
| Connexion réussie       | `user_id`, IP, horodatage                |
| Échec de connexion      | Email tenté, IP, horodatage              |
| Déconnexion             | `user_id`, horodatage                    |
| Création de tâche       | `user_id`, titre, horodatage             |
| Suppression de tâche    | `user_id`, `task_id`, horodatage         |
| Action administrateur   | `admin_id`, action, cible, horodatage    |
| Désactivation de compte | `admin_id`, `target_user_id`, horodatage |

```js
await pool.query(
  "INSERT INTO logs (id, user_id, action, ip_address, details, created_at) VALUES ($1, $2, $3, $4, $5, NOW())",
  [uuidv4(), userId, action, ipAddress, details],
);
```

### 4.11. Gestion des erreurs

Un middleware centralisé de gestion des erreurs est mis en place en fin de chaîne Express :

```js
app.use((err, req, res, next) => {
  console.error(err.stack); // Log interne uniquement
  res.status(err.status || 500).json({
    message: err.message || "Une erreur interne est survenue.",
  });
});
```

Les traces de pile (_stack traces_) et les détails techniques ne sont jamais exposés dans les réponses API envoyées aux clients. Les erreurs internes sont uniquement consignées dans les logs serveur.

---

## 5. Tests réalisés

### 5.1. Test de connexion invalide

**Scénario :** Tentative de connexion avec un email inexistant ou un mot de passe incorrect.

**Résultat attendu :** Message générique `"Identifiants incorrects"`, sans indication sur la nature de l'erreur (email ou mot de passe).

**Résultat observé :** ✅ Conforme. Le serveur retourne un statut HTTP 401 avec un message générique.

### 5.2. Test d'accès direct à une route protégée

**Scénario :** Requête vers `/api/tasks` sans cookie JWT valide.

**Résultat attendu :** Refus de l'accès avec statut HTTP 401.

**Résultat observé :** ✅ Le middleware `requireAuth` intercepte la requête et retourne `401 Unauthorized`.

### 5.3. Test d'accès à une route administrateur par un utilisateur simple

**Scénario :** Requête vers `/api/admin/users` avec un JWT valide appartenant à un utilisateur de rôle `user`.

**Résultat attendu :** Refus de l'accès avec statut HTTP 403.

**Résultat observé :** ✅ Le middleware `requireAdmin` retourne `403 Forbidden`.

### 5.4. Test d'accès aux tâches d'un autre utilisateur

**Scénario :** Utilisateur A tente d'accéder à la tâche d'identifiant appartenant à l'utilisateur B via `/api/tasks/:id`.

**Résultat attendu :** Refus de l'accès avec statut HTTP 403 ou 404.

**Résultat observé :** ✅ La vérification `task.user_id === req.user.id` bloque l'accès.

### 5.5. Test d'injection SQL

**Scénario :** Saisie de la chaîne `' OR '1'='1` dans le champ email du formulaire de connexion.

**Résultat attendu :** Aucune donnée retournée, la tentative d'injection est neutralisée.

**Résultat observé :** ✅ La requête paramétrée traite la saisie comme une valeur littérale. Aucun utilisateur n'est retourné.

### 5.6. Test XSS

**Scénario :** Création d'une tâche avec le titre `<script>alert('XSS')</script>`.

**Résultat attendu :** Le script ne s'exécute pas dans le navigateur.

**Résultat observé :** ✅ React échappe automatiquement les caractères HTML. Le titre s'affiche en texte brut sans exécution du script.

### 5.7. Test de rate limiting

**Scénario :** 15 tentatives de connexion consécutives en moins de 15 minutes.

**Résultat attendu :** Blocage après 10 tentatives avec message d'erreur approprié.

**Résultat observé :** ✅ La réponse HTTP 429 (_Too Many Requests_) est retournée à partir de la 11ème tentative.

### 5.8. Test de validation des entrées

**Scénario :** Soumission du formulaire d'inscription avec un email invalide (`notanemail`) et un mot de passe court (`123`).

**Résultat attendu :** Rejet de la requête avec messages d'erreur de validation.

**Résultat observé :** ✅ express-validator retourne les erreurs de validation avec statut HTTP 422.

---

## 6. Guide d'installation et d'exécution

### Prérequis

- [Docker](https://docs.docker.com/get-docker/) installé
- [Docker Compose](https://docs.docker.com/compose/install/) installé
- Ports `5000`, `5173` et `5454` disponibles sur la machine hôte

### Étapes

**1. Cloner le dépôt**

```bash
git clone https://github.com/IssamMekni/TaskManager.git
cd TaskManager
```

**2. Lancer l'application**

```bash
docker-compose up -d --build
```

Cette commande :

- Initialise la base de données PostgreSQL (port 5454) et exécute `schema.sql`
- Démarre le serveur backend Express (port 5000)
- Démarre le frontend React/Vite (port 5173)

**3. Accéder à l'application**

| Service                          | URL                   |
| -------------------------------- | --------------------- |
| Interface utilisateur (Frontend) | http://localhost:5173 |
| API Backend                      | http://localhost:5000 |

**4. Arrêter l'application**

```bash
docker-compose down
```

---

## 7. Conclusion

### 7.1. Récapitulatif de ce qui a été réalisé

Ce projet a permis de concevoir et de développer une application web complète de gestion de tâches en intégrant une approche **security-by-design**. L'ensemble des exigences de sécurité du cahier des charges ont été satisfaites :

- Authentification sécurisée avec hachage bcrypt et JWT HttpOnly
- Protection totale contre les injections SQL via les requêtes paramétrées
- Protection contre les XSS (React + helmet + validation)
- Contrôle d'accès RBAC rigoureux côté serveur
- Protection contre le brute-force via rate limiting
- Journalisation des événements sensibles
- Gestion centralisée et sécurisée des erreurs
- Déploiement conteneurisé avec Docker Compose

### 7.2. Difficultés rencontrées

- La configuration du mécanisme CSRF avec cookies `SameSite` a nécessité une attention particulière pour maintenir la compatibilité entre le frontend et l'API en développement local.
- La gestion des UUID comme clés primaires avec PostgreSQL a demandé l'utilisation de l'extension `uuid-ossp` et une attention particulière à la génération côté application.
- L'orchestration Docker Compose avec attente de la disponibilité de PostgreSQL avant le démarrage du backend a nécessité l'implémentation d'un script de `healthcheck`.

### 7.3. Limites actuelles du projet

- La protection CSRF repose uniquement sur les cookies `SameSite` ; l'ajout d'un véritable token CSRF (double-submit cookie pattern) renforcerait davantage cette protection.
- L'application n'implémente pas encore de mécanisme de rotation des tokens JWT (refresh token), ce qui signifie que l'expiration fixe d'une heure ne peut pas être repoussée sans reconnexion.
- Les logs sont stockés uniquement en base de données ; en production, il serait préférable d'ajouter une sortie vers un système de log externe (ex. : fichier rotatif, ELK Stack).
- L'absence de HTTPS en développement local (Docker) signifie que le cookie `Secure` n'est actif qu'en production.

### 7.4. Améliorations possibles

- Implémentation d'un mécanisme de **refresh token** pour prolonger les sessions sans réauthentification
- Ajout d'une **authentification à deux facteurs (2FA)** par email ou application TOTP
- Intégration d'un système de **notifications en temps réel** (WebSocket) pour les alertes de sécurité
- Mise en place d'un **pipeline CI/CD** avec analyses de sécurité automatisées (SAST, DAST)
- Déploiement en production avec **HTTPS/TLS** via un reverse proxy (Nginx + Certbot)
- Ajout de **tests automatisés** (unitaires et d'intégration) avec couverture des scénarios d'attaque

---

_Rapport rédigé dans le cadre du projet final de Sécurité des Applications Web — ISLAIB 2025/2026_
