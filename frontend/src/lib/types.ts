// Types miroir du modèle Prisma du backend (src/prisma/schema.prisma).
// Le backend renvoie les recettes "à plat" (sans relations jointes).

export type Role = "ADMIN" | "USER";

export interface Recipe {
  id: string;
  name: string;
  dietId: number;
  description: string | null;
  ingredients: string[];
  steps: string[];
  image: string | null;
  createdAt: string;
  UserId: string;
}

export interface Diet {
  id: number;
  name: string;
}

export interface RecipeAuthor {
  id: string;
  name: string;
}

export interface Comment {
  id: number;
  content: string;
  postedAt: string;
  User: RecipeAuthor;
}

export interface Like {
  id: number;
  likedAt: string;
  User: RecipeAuthor;
}

export interface CurrentUser {
  name: string;
  email: string;
  role: Role;
}

// Payload de création / mise à jour d'une recette.
export interface RecipeInput {
  name: string;
  dietId: number;
  description?: string;
  ingredients: string[];
  steps: string[];
  image?: string;
}

/* ---------------------- Administration ---------------------- */

export interface AdminStats {
  totals: {
    users: number;
    admins: number;
    recipes: number;
    comments: number;
    likes: number;
    diets: number;
  };
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: Role;
    createdAt: string;
  }>;
  recentRecipes: Array<{
    id: string;
    name: string;
    createdAt: string;
    User: { name: string };
  }>;
  topRecipes: Array<{
    id: string;
    name: string;
    _count: { likes: number; comments: number };
  }>;
  dietDistribution: Array<{ dietId: number; name: string; count: number }>;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  _count: { Recipe: number; Comment: number; Like: number };
}

export interface AdminRecipe {
  id: string;
  name: string;
  image: string | null;
  dietId: number;
  createdAt: string;
  User: { id: string; name: string; email: string };
  _count: { likes: number; comments: number };
}

export interface AdminComment {
  id: number;
  content: string;
  postedAt: string;
  User: { id: string; name: string };
  Recipe: { id: string; name: string };
}
