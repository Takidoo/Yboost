// Couche d'accès aux données côté SERVEUR (React Server Components).
// Ces fonctions s'exécutent sur le serveur Next.js : elles profitent du cache
// natif de `fetch` (revalidation ISR) pour éviter de retaper le backend à chaque requête.

import type { Recipe, Diet, Comment, Like } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

// Fenêtre de revalidation (secondes) pour le contenu lu publiquement.
const REVALIDATE = 60;

type FetchOptions = {
  revalidate?: number | false;
  tags?: string[];
};

async function serverFetch<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    next: {
      revalidate: opts.revalidate ?? REVALIDATE,
      tags: opts.tags,
    },
  });

  if (!res.ok) {
    throw new Error(`Backend ${res.status} sur ${path}`);
  }
  return res.json() as Promise<T>;
}

/** Liste paginée des recettes (endpoint public, avec recherche + filtre régime). */
export function getRecipes(
  params: { limit?: number; offset?: number; search?: string; dietId?: number } = {},
) {
  const qp = new URLSearchParams();
  if (params.limit) qp.set("limit", String(params.limit));
  if (params.offset) qp.set("offset", String(params.offset));
  if (params.search) qp.set("search", params.search);
  if (params.dietId) qp.set("dietId", String(params.dietId));
  const qs = qp.toString();
  return serverFetch<Recipe[]>(`/recipes${qs ? `?${qs}` : ""}`, { tags: ["recipes"] });
}

/** Détail d'une recette. Renvoie null si 404. */
export async function getRecipe(id: string): Promise<Recipe | null> {
  try {
    return await serverFetch<Recipe>(`/recipes/${id}`, { tags: [`recipe:${id}`] });
  } catch {
    return null;
  }
}

/** Liste des régimes/catégories. Mis en cache longtemps (change rarement). */
export function getDiets() {
  return serverFetch<Diet[]>("/diets", { revalidate: 300, tags: ["diets"] });
}

/** Commentaires d'une recette. */
export function getComments(recipeId: string) {
  return serverFetch<Comment[]>(`/comments/${recipeId}`, { tags: [`comments:${recipeId}`] });
}

/** Likes d'une recette. */
export function getLikes(recipeId: string) {
  return serverFetch<Like[]>(`/likes/${recipeId}`, { revalidate: 30, tags: [`likes:${recipeId}`] });
}
