# Documentation API REST — Gestion d'évènements

**Base URL** : `http://localhost:3000`

> **Authentification** : les routes d'écriture de `/evenements` (`POST`, `PUT`, `DELETE`) exigent un token JWT dans l'en-tête `Authorization: Bearer <token>`. Le token s'obtient via `POST /auth/login`. Voir [TUTO_AUTHENTIFICATION_JWT.md](TUTO_AUTHENTIFICATION_JWT.md).

> **Stockage en mémoire** : les données sont réinitialisées à chaque redémarrage du serveur (100 évènements de démonstration, de décembre 2026 à janvier 2028).

---

## Démarrage rapide

```powershell
cd backEnd/Express-API-REST-Evenements
npm install
Copy-Item .env.example .env     # puis renseignez JWT_SECRET
npm run dev                     # recompile et redémarre à chaque modification
```

Le serveur écoute sur le port défini dans `.env` (`3000` par défaut). L'ancien backend (produits) utilise le même port : ne lancez pas les deux en même temps.

### Organisation du code

```
src/
├── index.ts                     point d'entrée : démarre le serveur
├── server.ts                    configuration Express (middlewares + routeurs)
├── utils.ts                     fonctions utilitaires (messages d'erreur, validation)
├── data/
│   ├── evenement.ts             modèle : interface IEvenement + classe Evenement
│   ├── evenementList.ts         « base de données » des évènements (en mémoire)
│   ├── user.ts                  types liés aux comptes et au token
│   └── userList.ts              « base de données » des comptes (en mémoire)
├── services/
│   └── authService.ts           bcrypt (mots de passe) + JWT (tokens)
├── middleware/
│   ├── authenticateJWT.ts       gardien : vérifie le token
│   └── errorHandler.ts          transforme les erreurs en réponse JSON 500
└── routes/
    ├── authRouter.ts            /auth/*
    └── evenementsRouter.ts      /evenements/*
```

---

## Routes `/auth`

### Inscription (publique)

```
POST /auth/register
Content-Type: application/json
```

```json
{ "username": "alice", "password": "secret1234" }
```

`username` : 3 caractères minimum. `password` : 8 caractères minimum. Le rôle attribué est toujours `user`.

**Réponse** `201` : `{ "id": "2", "username": "alice", "role": "user" }`
**Réponse** `400` : champ manquant ou trop court
**Réponse** `409` : `{ "message": "Ce nom d'utilisateur est déjà utilisé" }`

---

### Connexion (publique)

```
POST /auth/login
Content-Type: application/json
```

```json
{ "username": "admin", "password": "admin123" }
```

**Réponse** `200` : `{ "token": "<jwt>", "user": { "id": "1", "username": "admin", "role": "admin" } }`
**Réponse** `401` : `{ "message": "Identifiants invalides" }`

Compte de démonstration créé au démarrage : `admin` / `admin123`.

---

### Profil connecté (protégée)

```
GET /auth/me
Authorization: Bearer <token>
```

**Réponse** `200` : `{ "id": "1", "username": "admin", "role": "admin" }`
**Réponse** `401` : `{ "message": "Token manquant" }`, `"Token invalide"` ou `"Token expiré"`

---

## Modèle `Evenement`

| Champ                | Type     | Description                                                   |
|----------------------|----------|---------------------------------------------------------------|
| `id`                 | `string` | Identifiant unique (généré par le serveur)                    |
| `titre`              | `string` | Titre de l'évènement (**unique**, obligatoire)                |
| `date`               | `string` | Date ISO 8601 : `AAAA-MM-JJ` ou `AAAA-MM-JJTHH:mm`            |
| `email_organisateur` | `string` | Adresse e-mail de l'organisateur (format vérifié)             |

Exemple :

```json
{
  "id": "2",
  "titre": "Meetup TypeScript",
  "date": "2026-12-08T18:30",
  "email_organisateur": "meetup@exemple.fr"
}
```

> **Pourquoi la date est-elle une `string` ?** JSON n'a pas de type « date » : une date voyage toujours sous forme de texte. Côté Angular, on l'affiche avec le pipe `date` (`{{ evenement.date | date:'dd/MM/yyyy HH:mm' }}`) ou on la convertit avec `new Date(evenement.date)`.

Interface TypeScript à reprendre côté Angular :

```ts
export interface Evenement {
  id: string;
  titre: string;
  date: string;
  email_organisateur: string;
}
```

---

## Routes `/evenements`

| Méthode  | Route                                   | Accès  | Description                               |
|----------|-----------------------------------------|--------|-------------------------------------------|
| `GET`    | `/evenements`                           | public | Liste de tous les évènements              |
| `GET`    | `/evenements/:id`                       | public | Un évènement par son id                   |
| `GET`    | `/evenements/titre/:titre`              | public | Un évènement par son titre                |
| `GET`    | `/evenements/organisateurs`             | public | Liste des e-mails d'organisateurs         |
| `GET`    | `/evenements/organisateur/:email`       | public | Évènements d'un organisateur              |
| `GET`    | `/evenements/exists/:titre`             | public | Le titre existe-t-il ? (`true`/`false`)   |
| `GET`    | `/evenements/count/total`               | public | Nombre total d'évènements                 |
| `POST`   | `/evenements`                           | token  | Créer un évènement                        |
| `PUT`    | `/evenements/:id`                       | token  | Modifier un évènement                     |
| `DELETE` | `/evenements/:id`                       | token  | Supprimer par id                          |
| `DELETE` | `/evenements/titre/:titre`              | token  | Supprimer par titre                       |

---

### Lister tous les évènements

```
GET /evenements
```

**Réponse** `200` : tableau `Evenement[]`

---

### Récupérer un évènement par ID

```
GET /evenements/:id
```

| Paramètre | Type     | Description                  |
|-----------|----------|------------------------------|
| `id`      | `string` | Identifiant de l'évènement   |

**Réponse** `200` : objet `Evenement`
**Réponse** `404` : `{ "message": "Évènement non trouvé" }`

---

### Récupérer un évènement par titre

```
GET /evenements/titre/:titre
```

| Paramètre | Type     | Description                                           |
|-----------|----------|-------------------------------------------------------|
| `titre`   | `string` | Titre exact (encodé dans l'URL : espace → `%20`)      |

Exemple : `GET /evenements/titre/Meetup%20Node.js`

> Côté Angular, utilisez `encodeURIComponent(titre)` pour construire l'URL.

**Réponse** `200` : objet `Evenement`
**Réponse** `404` : `{ "message": "Évènement non trouvé" }`

---

### Lister les organisateurs

```
GET /evenements/organisateurs
```

**Réponse** `200` : tableau `string[]` (e-mails sans doublon)

Organisateurs des données de démonstration : `formation@exemple.fr`, `meetup@exemple.fr`, `conference@exemple.fr`, `webinaire@exemple.fr`, `rh@exemple.fr`, `direction@exemple.fr`, `communication@exemple.fr`, `asso@exemple.fr`.

---

### Filtrer les évènements par organisateur

```
GET /evenements/organisateur/:email
```

| Paramètre | Type     | Description                     |
|-----------|----------|---------------------------------|
| `email`   | `string` | E-mail exact de l'organisateur  |

**Réponse** `200` : tableau `Evenement[]` (vide si aucun évènement)

---

### Vérifier si un titre existe

```
GET /evenements/exists/:titre
```

**Réponse** `200` : `true` ou `false`

> Utile pour un **validateur asynchrone** de formulaire Angular (« ce titre est déjà pris »).

---

### Compter le nombre total d'évènements

```
GET /evenements/count/total
```

**Réponse** `200` : `number`

---

### Créer un évènement (protégée)

```
POST /evenements
Authorization: Bearer <token>
Content-Type: application/json
```

**Corps de la requête** :

```json
{
  "titre": "Nouvel évènement",
  "date": "2027-04-10T14:00",
  "email_organisateur": "organisateur@exemple.fr"
}
```

Règles de validation :

- `titre` : chaîne non vide ;
- `date` : `AAAA-MM-JJ` ou `AAAA-MM-JJTHH:mm`, et date réelle (`2026-13-45` est refusée) ;
- `email_organisateur` : format `nom@domaine.ext`.

Les champs non prévus (par ex. un `id`) sont ignorés : l'`id` est toujours généré par le serveur.

**Réponse** `201` : objet `Evenement` créé (avec `id` généré)
**Réponse** `400` : `{ "message": "Le champ 'date' doit être une date au format ..." }` (le message indique le champ fautif)
**Réponse** `401` : token manquant, invalide ou expiré
**Réponse** `409` : `{ "message": "Un évènement avec ce titre existe déjà" }`

---

### Modifier un évènement (protégée)

```
PUT /evenements/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Corps de la requête** : même structure et mêmes règles que la création (les 3 champs sont obligatoires : `PUT` remplace l'évènement entier).

**Réponse** `200` : objet `Evenement` mis à jour
**Réponse** `400` : données invalides
**Réponse** `401` : token manquant, invalide ou expiré
**Réponse** `404` : `{ "message": "Évènement non trouvé" }`
**Réponse** `409` : `{ "message": "Un autre évènement porte déjà ce titre" }`

---

### Supprimer un évènement par ID (protégée)

```
DELETE /evenements/:id
Authorization: Bearer <token>
```

**Réponse** `200` : `{ "message": "Évènement avec id {id} supprimé" }`
**Réponse** `401` : token manquant, invalide ou expiré
**Réponse** `404` : `{ "message": "Évènement non trouvé" }`

---

### Supprimer un évènement par titre (protégée)

```
DELETE /evenements/titre/:titre
Authorization: Bearer <token>
```

**Réponse** `200` : `{ "message": "Évènement \"{titre}\" supprimé" }`
**Réponse** `401` : token manquant, invalide ou expiré
**Réponse** `404` : `{ "message": "Évènement non trouvé" }`

---

## Codes HTTP utilisés

| Code  | Signification          | Quand ?                                                 |
|-------|------------------------|---------------------------------------------------------|
| `200` | OK                     | lecture, modification ou suppression réussie            |
| `201` | Created                | création réussie (évènement, compte)                    |
| `400` | Bad Request            | données envoyées invalides                              |
| `401` | Unauthorized           | token absent, invalide ou expiré ; mauvais identifiants |
| `404` | Not Found              | évènement (ou utilisateur) inexistant                   |
| `409` | Conflict               | titre ou nom d'utilisateur déjà pris                    |
| `500` | Internal Server Error  | erreur inattendue côté serveur                          |

## Gestion des erreurs

Toute erreur serveur non gérée retourne :

```
HTTP 500
```

```json
{
  "error": {
    "message": "Description de l'erreur"
  }
}
```
