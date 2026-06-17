# YBoost 

Une application full-stack de gestion de recettes avec système de régimes alimentaires, authentification utilisateur et interactions sociales.

##  Vue d'ensemble

YBoost permet aux utilisateurs de :
- Créer et partager des recettes
- Associer des recettes à des régimes alimentaires (Vegan, Kéto, Méditerranéen, etc.)
- Liker et commenter les recettes
- Accéder à un tableau de bord administrateur pour modérer le contenu

##  Architecture

### Backend
- **Framework** : Express.js avec TypeScript
- **Base de données** : PostgreSQL via Prisma ORM
- **Authentification** : JWT + Bcrypt
- **Validation** : Zod
- **Sécurité** : Rate limiting

**Structure** :
- `controllers/` : Logique métier
- `services/` : Opérations métier réutilisables
- `routes/` : Définition des endpoints API
- `validators/` : Validation des requêtes
- `middlewares/` : Authentification et traitements globaux

### Frontend
- **Framework** : Next.js 15.1.6
- **UI** : React 19 + Tailwind CSS
- **Language** : TypeScript
- **Port** : 3001

##  Modèle de données

```
User (email unique, authentification)
├── Recipe[] (recettes créées)
├── Like[] (recettes aimées)
└── Comment[] (commentaires postés)

Recipe
├── User (auteur)
├── Diet (régime associé)
├── Like[]
└── Comment[]

Diet
└── Recipe[]
```

##  Installation

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

### Backend

```bash
cd Yboost/backend
npm install
npx prisma migrate dev
npm run seed  # Remplir la base avec des données initiales
npm run dev   # Démarrer en développement (port 3000)
```

**Variables d'environnement** (`.env`) :
```
DATABASE_URL="postgresql://user:password@localhost:5432/yboost"
JWT_SECRET="your_secret_key"
NODE_ENV="development"
```

### Frontend

```bash
cd Yboost/frontend
npm install
npm run dev   # Démarrer sur http://localhost:3001
```

## 📡 API Endpoints

### Authentification
- `POST /api/auth/register` - Créer un compte
- `POST /api/auth/login` - Se connecter

### Utilisateurs
- `GET /api/users/:id` - Profil utilisateur
- `PUT /api/users/:id` - Modifier le profil

### Recettes
- `GET /api/recipes` - Lister les recettes
- `GET /api/recipes/:id` - Détails d'une recette
- `POST /api/recipes` - Créer une recette
- `PUT /api/recipes/:id` - Modifier une recette
- `DELETE /api/recipes/:id` - Supprimer une recette

### Interactions
- `POST /api/likes/:recipeId` - Liker une recette
- `DELETE /api/likes/:recipeId` - Retirer un like
- `POST /api/comments/:recipeId` - Commenter une recette
- `DELETE /api/comments/:commentId` - Supprimer un commentaire

### Admin
- `GET /api/admin/users` - Gérer les utilisateurs
- `GET /api/admin/recipes` - Modérer les recettes
- `GET /api/admin/comments` - Modérer les commentaires

## 🛠️ Scripts disponibles

### Backend
```bash
npm run dev     # Développement avec rechargement auto
npm run build   # Compiler TypeScript
npm start       # Production
npm run seed    # Remplir la BD avec des données
```

### Frontend
```bash
npm run dev     # Développement
npm run build   # Production
npm start       # Démarrer en production
npm run lint    # Vérifier le code
```

##  Structure du projet

```
Yboost/
├── backend/
│   ├── src/
│   │   ├── controllers/   # Logique des endpoints
│   │   ├── services/      # Logique métier
│   │   ├── routes/        # Routes API
│   │   ├── validators/    # Validation Zod
│   │   ├── middlewares/   # Auth, erreurs
│   │   └── utils/         # JWT, erreurs
│   └── prisma/
│       └── schema.prisma  # Modèle de données
└── frontend/
    └── src/
        ├── app/           # Pages Next.js
        ├── components/    # Composants React
        └── ...
```

##  Rôles

- **USER** : Utilisateur standard (créer/modifier ses recettes, liker, commenter)
- **ADMIN** : Accès au tableau de bord administrateur (modération complète)

##  Sécurité

- Mots de passe hachés avec Bcrypt
- Tokens JWT pour authentification
- Rate limiting sur les endpoints critiques
- Validation Zod côté serveur

##  Contribution

1. Créer une branche `feature/...`
2. Valider avec les tests existants
3. Créer une pull request

##  Licence

ISC
