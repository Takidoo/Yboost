"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteAdminRecipe, fetchAdminRecipes } from "@/lib/admin-api";
import type { AdminRecipe } from "@/lib/types";
import { ConfirmButton, ErrorBanner, Loader, Panel } from "@/components/admin/widgets";

export default function AdminRecipesPage() {
  const [recipes, setRecipes] = useState<AdminRecipe[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetchAdminRecipes()
      .then((r) => active && setRecipes(r))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  async function remove(r: AdminRecipe) {
    setError(null);
    try {
      await deleteAdminRecipe(r.id);
      setRecipes((prev) => prev?.filter((x) => x.id !== r.id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la suppression");
    }
  }

  if (error && !recipes) return <ErrorBanner message={error} />;
  if (!recipes) return <Loader label="Chargement des recettes…" />;

  const visible = query
    ? recipes.filter(
        (r) =>
          r.name.toLowerCase().includes(query.toLowerCase()) ||
          r.User.name.toLowerCase().includes(query.toLowerCase()),
      )
    : recipes;

  return (
    <Panel
      title="Recettes"
      description={`${recipes.length} recette${recipes.length > 1 ? "s" : ""} publiée${recipes.length > 1 ? "s" : ""}. Vous pouvez supprimer n’importe quelle recette.`}
      action={
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtrer…"
          className="rounded-full border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-4 py-2 text-sm outline-none focus:border-[color:var(--color-coral)]"
        />
      }
    >
      <ErrorBanner message={error} />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-[color:var(--color-paper-deep)] text-left text-xs uppercase tracking-widest text-[color:var(--color-muted)]">
              <th className="py-3 pr-4 font-semibold">Recette</th>
              <th className="py-3 pr-4 font-semibold">Auteur</th>
              <th className="py-3 pr-4 font-semibold">Engagement</th>
              <th className="py-3 pr-4 font-semibold">Date</th>
              <th className="py-3 pr-0 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr
                key={r.id}
                className="border-b border-[color:var(--color-paper-deep)]/60 last:border-0"
              >
                <td className="py-3 pr-4">
                  <Link
                    href={`/recipes/${r.id}`}
                    className="font-semibold hover:text-[color:var(--color-coral)]"
                  >
                    {r.name}
                  </Link>
                </td>
                <td className="py-3 pr-4 text-[color:var(--color-ink-soft)]">{r.User.name}</td>
                <td className="py-3 pr-4 text-xs text-[color:var(--color-muted)]">
                  ❤️ {r._count.likes} · 💬 {r._count.comments}
                </td>
                <td className="py-3 pr-4 text-xs text-[color:var(--color-muted)]">
                  {new Date(r.createdAt).toLocaleDateString("fr-FR")}
                </td>
                <td className="py-3 pr-0">
                  <div className="flex justify-end">
                    <ConfirmButton onConfirm={() => remove(r)} label="Supprimer" />
                  </div>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-[color:var(--color-muted)]">
                  Aucune recette.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
