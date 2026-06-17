# Yboost — Frontend

Frontend du carnet de recettes **Yboost**, construit avec **Next.js 15 (App Router)**,
**React 19** et **Tailwind CSS v4**. Il consomme l'API Express/Prisma du dossier `../backend`.

## Démarrer

```bash
# 1. Backend (port 3000)
cd ../backend && npm run dev

# 2. Frontend (port 3001)
cd frontend && npm install && npm run dev
```

Le frontend tourne sur **http://localhost:3001** (le backend occupe déjà le 3000).
L'URL de l'API se règle via `.env.local` → `NEXT_PUBLIC_API_URL`.

## Architecture

```
src/
├── app/                     # Routes (App Router)
│   ├── layout.tsx           # Polices, AuthProvider, Navbar, Footer
│   ├── page.tsx             # Accueil (Server Component)
│   ├── recipes/             # Liste + détail + skeleton de chargement
│   ├── new/                 # Publication d'une recette
│   ├── login/ • register/   # Authentification
│   ├── admin/               # Panneau d'administration (protégé ADMIN)
│   │   ├── page.tsx         #   Tableau de bord (stats)
│   │   ├── users/           #   Gestion des comptes + rôles
│   │   ├── recipes/         #   Modération des recettes
│   │   ├── comments/        #   Modération des commentaires
│   │   └── diets/           #   Gestion des catégories
│   └── not-found.tsx
├── components/              # Navbar, Hero, cartes, formulaires, îlots interactifs
│   └── admin/               # AdminShell (garde + sidebar), widgets
└── lib/
    ├── api.ts               # Lectures SERVEUR (fetch + cache ISR)
    ├── client-api.ts        # Actions CLIENT authentifiées (JWT)
    ├── admin-api.ts         # Appels d'administration (JWT, rôle revérifié backend)
    ├── auth-context.tsx     # Session globale (JWT en localStorage)
    └── types.ts             # Types miroir du schéma Prisma
```

### Principes

- **Server Components par défaut** : les lectures (recettes, régimes, commentaires)
  se font sur le serveur avec le cache `fetch` de Next (revalidation ISR), donc
  zéro requête réseau au chargement initial et un HTML prêt pour le SEO.
- **Îlots clients ciblés** : seuls les éléments interactifs (like, commentaires,
  formulaires, auth) sont des Client Components → bundle JS minimal (~102 kB partagés).
- **Mises à jour optimistes** sur les likes et commentaires (rollback si erreur).
- **Auth JWT** stockée en localStorage, décodée côté client pour l'id/rôle, profil
  hydraté via `/users/me`.

### Administration

Le panneau `/admin` est réservé au rôle `ADMIN` (garde côté client + revérification
backend sur **chaque** appel `/api/admin/*`). Il permet :

- **Tableau de bord** : compteurs (users, recettes, commentaires, j'aime…), derniers
  inscrits, recettes récentes, top recettes par likes, répartition par catégorie.
- **Utilisateurs** : promouvoir / rétrograder (USER ↔ ADMIN), supprimer un compte
  (avec son contenu, en cascade). Un admin ne peut pas se rétrograder/supprimer lui-même.
- **Recettes & commentaires** : suppression de **n'importe quel** contenu (modération).
- **Catégories** : créer / supprimer des régimes.

#### Créer le premier administrateur

Le `register` crée toujours des comptes `USER`. Pour désigner le premier admin :

```bash
cd ../backend
npm run make-admin -- votre@email.fr   # le compte doit déjà exister
```

Les administrateurs suivants se gèrent ensuite depuis `/admin/users`.

## Sécurité — durcissements appliqués

- **JWT_SECRET** fort exigé au démarrage (le serveur refuse de tourner si < 32 caractères).
- **Rate limiting** sur `/auth/*` (10 essais / 15 min / IP) — anti brute-force.
- **Validation stricte** (zod) avec bornes de taille partout + corps limité à 100 ko.
- **Rôle revérifié en base** sur les routes admin (un admin rétrogradé / supprimé
  perd l'accès immédiatement, sans attendre l'expiration du token).
- **`next/image` en allowlist** d'hôtes (pas de proxy ouvert / SSRF) ; les images
  hors liste retombent sur le dégradé. Côté backend, l'URL d'image doit être https.
- **Pas d'email exposé** par `GET /users/:id` (profil public = `id, name, role`).
- **Suppression d'utilisateur 100 % atomique** (transaction Prisma interactive).

### Arbitrages assumés (non « corrigés », par choix)

- **Token en `localStorage`** plutôt qu'en cookie `httpOnly` : passer aux cookies
  imposerait des cookies côté backend + CORS `credentials` + protection CSRF
  (refonte lourde). Sans vecteur XSS (React échappe tout), le risque reste faible.
- **`register` renvoie 409 « Email already in use »** : révèle l'existence d'un
  compte, mais le masquer dégrade l'UX d'inscription. Mitigé par le rate limiting.
- **Recherche `ILIKE '%terme%'`** : un index B-tree classique n'accélère pas un
  motif à joker en tête. Pour passer à l'échelle, créer un index trigramme :
  `CREATE EXTENSION IF NOT EXISTS pg_trgm; CREATE INDEX recipe_name_trgm ON "Recipe" USING gin (name gin_trgm_ops);`
  (non appliqué automatiquement car il ajoute une extension à la base).
