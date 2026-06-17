// Couche d'accès CLIENT pour l'administration. Toutes les requêtes sont
// authentifiées (JWT). Le backend revérifie systématiquement le rôle ADMIN.

import type {
  AdminComment,
  AdminRecipe,
  AdminStats,
  AdminUser,
  Diet,
  Role,
} from "./types";
import { ApiError, getToken } from "./client-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new ApiError(data?.error ?? `Erreur ${res.status}`, res.status);
  return data as T;
}

/* Dashboard */
export const fetchStats = () => adminFetch<AdminStats>("/admin/stats");

/* Utilisateurs */
export const fetchUsers = () => adminFetch<AdminUser[]>("/admin/users");
export const updateUserRole = (id: string, role: Role) =>
  adminFetch<AdminUser>(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
export const deleteUser = (id: string) =>
  adminFetch<{ id: string; deletedRecipes: number }>(`/admin/users/${id}`, {
    method: "DELETE",
  });

/* Recettes (modération) */
export const fetchAdminRecipes = () => adminFetch<AdminRecipe[]>("/admin/recipes");
export const deleteAdminRecipe = (id: string) =>
  adminFetch<{ id: string }>(`/admin/recipes/${id}`, { method: "DELETE" });

/* Commentaires (modération) */
export const fetchAdminComments = () => adminFetch<AdminComment[]>("/admin/comments");
export const deleteAdminComment = (id: number) =>
  adminFetch<{ id: number }>(`/admin/comments/${id}`, { method: "DELETE" });

/* Régimes / catégories — endpoints /diets existants (GET public, POST/DELETE ADMIN) */
export const fetchDiets = () => adminFetch<Diet[]>("/diets");
export const createDiet = (name: string) =>
  adminFetch<Diet>("/diets", { method: "POST", body: JSON.stringify({ name }) });
export const deleteDiet = (id: number) =>
  adminFetch<Diet>(`/diets/${id}`, { method: "DELETE" });
