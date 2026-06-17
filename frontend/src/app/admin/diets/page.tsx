"use client";

import { useEffect, useState } from "react";
import { createDiet, deleteDiet, fetchDiets } from "@/lib/admin-api";
import type { Diet } from "@/lib/types";
import { ConfirmButton, ErrorBanner, Loader, Panel } from "@/components/admin/widgets";

export default function AdminDietsPage() {
  const [diets, setDiets] = useState<Diet[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetchDiets()
      .then((d) => active && setDiets(d))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const created = await createDiet(name.trim());
      setDiets((prev) => [...(prev ?? []), created]);
      setName("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la création");
    } finally {
      setBusy(false);
    }
  }

  async function remove(d: Diet) {
    setError(null);
    try {
      await deleteDiet(d.id);
      setDiets((prev) => prev?.filter((x) => x.id !== d.id) ?? null);
    } catch (e) {
      // Le backend refuse si des recettes utilisent encore ce régime (clé étrangère).
      setError(
        e instanceof Error
          ? `${e.message} — des recettes utilisent peut-être encore cette catégorie.`
          : "Échec de la suppression",
      );
    }
  }

  if (error && !diets) return <ErrorBanner message={error} />;
  if (!diets) return <Loader label="Chargement des catégories…" />;

  return (
    <Panel
      title="Catégories / régimes"
      description="Les régimes proposés au moment de publier une recette."
    >
      <ErrorBanner message={error} />

      {/* Ajout */}
      <form onSubmit={add} className="mb-6 flex gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nouvelle catégorie (ex : Végétarien)"
          className="flex-1 rounded-full border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-5 py-2.5 text-sm outline-none focus:border-[color:var(--color-coral)]"
        />
        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="btn-primary px-6 py-2.5 text-sm font-semibold disabled:opacity-50"
        >
          {busy ? "Ajout…" : "Ajouter"}
        </button>
      </form>

      {/* Liste */}
      <ul className="flex flex-wrap gap-3">
        {diets.map((d) => (
          <li
            key={d.id}
            className="flex items-center gap-3 rounded-full border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] py-1.5 pl-5 pr-2"
          >
            <span className="text-sm font-medium">{d.name}</span>
            <ConfirmButton onConfirm={() => remove(d)} label="✕" confirmLabel="Sûr ?" />
          </li>
        ))}
        {diets.length === 0 && (
          <li className="text-sm text-[color:var(--color-muted)]">Aucune catégorie.</li>
        )}
      </ul>
    </Panel>
  );
}
