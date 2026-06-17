// Couche d'accès aux données côté CLIENT (composants interactifs).
// Utilisée pour les actions authentifiées (like, commentaire, création de recette,
// login/register). Le token JWT est injecté depuis le localStorage.

import type { Comment, CurrentUser, Like, Recipe, RecipeInput } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

export const TOKEN_KEY = "yboost_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function clientFetch<T>(
  path: string,
  init: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (init.auth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });

  // 204 / corps vide possible sur certaines actions.
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new ApiError(data?.error ?? `Erreur ${res.status}`, res.status);
  }
  return data as T;
}

// ---- Auth ----
export function login(email: string, password: string) {
  return clientFetch<{ token: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function register(name: string, email: string, password: string) {
  return clientFetch<{ token: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function me() {
  return clientFetch<CurrentUser>("/users/me", { auth: true });
}

// ---- Recettes ----
export function createRecipe(input: RecipeInput) {
  return clientFetch<Recipe>("/recipes", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
}

export function deleteRecipe(id: string) {
  return clientFetch<Recipe>(`/recipes/${id}`, { method: "DELETE", auth: true });
}

// ---- Likes ----
export function likeRecipe(recipeId: string) {
  return clientFetch<Like>("/likes", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ recipeId }),
  });
}

export function unlikeRecipe(recipeId: string) {
  return clientFetch<Like>("/likes", {
    method: "DELETE",
    auth: true,
    body: JSON.stringify({ recipeId }),
  });
}

export function getLikes(recipeId: string) {
  return clientFetch<Like[]>(`/likes/${recipeId}`);
}

// ---- Commentaires ----
export function getComments(recipeId: string) {
  return clientFetch<Comment[]>(`/comments/${recipeId}`);
}

export function createComment(recipeId: string, content: string) {
  return clientFetch<Comment>("/comments", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ recipeId, content }),
  });
}

export function deleteComment(commentId: number) {
  return clientFetch<Comment>(`/comments/${commentId}`, { method: "DELETE", auth: true });
}

export { ApiError };
