# LocaMat – Location de matériel

Projet de groupe ESILV (BIC 2), cours de développement Web.

Les utilisateurs parcourent un catalogue de matériel et le réservent sur des dates. L'admin gère le catalogue, les réservations, les incidents et les comptes.

## Technologies

- Front : React 19 + Vite, React Router
- Back : Node.js, Express 5, API REST
- Base de données : PostgreSQL 17 avec Sequelize
- Authentification : JWT (valable 1 h), mots de passe hachés avec bcrypt
- Tout tourne avec Docker Compose

## Lancer le projet

Prérequis : Docker Desktop, Git, ports 3000 et 5173 libres.

```bash
git clone https://github.com/tonyk-debug/location-materiel.git
cd location-materiel
docker compose up -d
docker compose exec backend npm run seed
```

- Site : http://localhost:5173
- API : http://localhost:3000/api (test : http://localhost:3000/api/health)

Le premier lancement est un peu long : les conteneurs font `npm install` tout seuls.

## Comptes de test

| Rôle  | Email          | Mot de passe |
|-------|----------------|--------------|
| Admin | admin@test.com | admin123     |
| User  | alice@test.com | user123      |
| User  | bob@test.com   | user123      |

Le seed crée aussi 3 catégories, 10 matériels, 7 réservations et 2 incidents. Attention : il vide la base à chaque fois.

## Commandes utiles

| Commande | À quoi ça sert |
|---|---|
| `docker compose logs -f backend` | Voir les logs de l'API |
| `docker compose restart backend` | Relancer l'API (à faire après une modif du back sous Windows) |
| `docker compose exec backend npm run seed` | Remettre les données de test |
| `docker compose down` | Arrêter le projet |
| `docker compose down -v` | Arrêter le projet et effacer la base |

## Fonctionnalités

**Utilisateur**
- Inscription et connexion
- Catalogue avec recherche, filtre par catégorie, tri et pagination
- Réservation entre deux dates : refusée si le matériel est en maintenance, si les dates sont passées ou inversées, ou si la période est déjà prise
- Mes réservations : filtre par statut et annulation
- Signaler un incident sur un matériel loué, voir ses incidents

**Admin**
- Catégories et matériels : ajouter, modifier, supprimer
- Réservations : valider, refuser, remettre au client, enregistrer le retour
- Incidents : prendre en charge, résoudre, mettre le matériel en maintenance
- Utilisateurs : changer le rôle, supprimer un compte

## Cycle de vie d'une réservation

```
en_attente → validee → en_cours → rendue
en_attente → refusee
en_attente / validee → annulee   (par l'utilisateur, avant le début)
```

Les autres changements sont refusés par l'API. Une réservation en cours dont la date de fin est passée est affichée « en retard ».

## Rôles et sécurité

| Action | Visiteur | User | Admin |
|---|:-:|:-:|:-:|
| Voir le catalogue | oui | oui | oui |
| Réserver, voir ses réservations | non | oui | oui |
| Signaler un incident | non | oui | non |
| Gérer le catalogue, les réservations, les incidents et les utilisateurs | non | non | oui |

- Les droits sont vérifiés dans l'API, pas seulement cachés dans le front : `authenticate` renvoie 401 sans token, `authorize("admin")` renvoie 403 si le rôle n'est pas le bon.
- Un utilisateur ne voit que ses propres réservations et incidents. La réservation d'un autre renvoie 404.
- Le mot de passe n'est jamais renvoyé par l'API, et on ne peut pas choisir son rôle à l'inscription.
- Une réservation est créée dans une transaction : si deux personnes réservent le même matériel en même temps, une seule passe (409 pour l'autre).

## Composants React réutilisables

- **DataTable** : tableau avec recherche, tri, pagination et boutons d'action (utilisé dans 8 pages)
- **FormBuilder** : formulaire généré à partir d'une liste de champs (utilisé pour 7 formulaires)
- **ConfirmModal** : fenêtre de confirmation avant les actions importantes (utilisée dans 5 pages)

## API

Toutes les routes sont sous `/api`. Des exemples de requêtes sont dans `backend/request.http`.

| Ressource | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Catégories | `GET /categories`, `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` |
| Matériels | `GET /materiels`, `GET /materiels/:id`, `GET /materiels/:id/disponibilite`, `POST /materiels`, `PUT /materiels/:id`, `DELETE /materiels/:id` |
| Réservations | `GET /reservations`, `GET /reservations/:id`, `POST /reservations`, `PATCH /reservations/:id/annuler`, `PATCH /reservations/:id/statut` |
| Incidents | `GET /incidents`, `POST /incidents`, `PATCH /incidents/:id` |
| Utilisateurs (admin) | `GET /users`, `PATCH /users/:id/role`, `DELETE /users/:id` |

Codes de retour utilisés : 200, 201, 204, 400, 401, 403, 404, 409, 422.

## Modèle de données

User, Categorie, Materiel, Reservation, Incident.

- Une catégorie a plusieurs matériels.
- Un matériel a plusieurs réservations et plusieurs incidents.
- Un utilisateur a plusieurs réservations et plusieurs incidents.
- Un incident peut être lié à une réservation.

Les tables sont créées automatiquement au démarrage (`sequelize.sync`).

## Structure du projet

```
compose.yml
backend/
  server.js, app.js
  config/         connexion à la base
  models/         modèles Sequelize
  routes/         routes de l'API
  middlewares/    authenticate, authorize, errorHandler
  services/       règles des réservations
  utils/
  seed/seed.js    données de test
frontend/src/
  App.jsx         routes du site
  api/client.js   appels à l'API
  context/        connexion (AuthProvider)
  components/     composants réutilisables
  views/          pages
  utils/
```

## Problèmes fréquents

| Problème | Solution |
|---|---|
| Le backend s'arrête au premier lancement | La base n'était pas prête : `docker compose restart backend` |
| Une modif du back n'est pas prise en compte (Windows) | `docker compose restart backend` |
| Erreur 401 alors qu'on était connecté | Le token dure 1 h : se reconnecter |
| Erreur après un changement de modèle | `docker compose exec backend npm run seed` |
| Port 3000 ou 5173 déjà utilisé | Fermer le programme qui utilise ce port |

## Équipe

| Membre | GitHub | Travail réalisé |
|---|---|---|
| Tony | tonyk-debug | Mise en place du projet (Express, Sequelize, Docker, squelette React), premiers modèles et seed,  réservations (back et front), ConfirmModal |
| Kenny | versyck | Catégories, matériels et incidents (back et front), DataTable, catalogue et fiche matériel, pages admin catégories, matériels et incidents, style (Pico CSS), corrections de sécurité |
| Chengyin | chengyinMIA | authentification (back et front), FormBuilder, gestion des utilisateurs|


## Vidéo de démo

Lien : https://youtu.be/-dvir7_xWgM
