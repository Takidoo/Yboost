"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { ApiError, createRecipe } from "@/lib/client-api";
import type { Diet } from "@/lib/types";

// Champ liste dynamique (ingrédients / étapes) : ajout, suppression, édition.
function DynamicList({
  label,
  placeholder,
  items,
  setItems,
  ordered,
}: {
  label: string;
  placeholder: string;
  items: string[];
  setItems: (v: string[]) => void;
  ordered?: boolean;
}) {
  const update = (i: number, v: string) =>
    setItems(items.map((it, idx) => (idx === i ? v : it)));
  const add = () => setItems([...items, ""]);
  const remove = (i: number) =>
    setItems(items.length > 1 ? items.filter((_, idx) => idx !== i) : items);

  return (
    <div>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
        {label}
      </span>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-blush)] text-xs font-bold text-[color:var(--color-coral-deep)]">
              {ordered ? i + 1 : "•"}
            </span>
            <input
              value={item}
              onChange={(e) => update(i, e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-4 py-2.5 text-sm outline-none focus:border-[color:var(--color-coral)]"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label="Supprimer"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[color:var(--color-muted)] hover:bg-[color:var(--color-blush)] hover:text-[color:var(--color-coral-deep)]"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        className="mt-3 text-sm font-semibold text-[color:var(--color-coral-deep)] hover:underline"
      >
        + Ajouter
      </button>
    </div>
  );
}

export function RecipeForm({ diets }: { diets: Diet[] }) {
  const router = useRouter();
  const { isAuthenticated, ready } = useAuth();

  const [name, setName] = useState("");
  const [dietId, setDietId] = useState<number | "">(diets[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([""]);
  const [steps, setSteps] = useState<string[]>([""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Garde-fou : redirection si non connecté une fois l'auth hydratée.
  useEffect(() => {
    if (ready && !isAuthenticated) router.replace("/login");
  }, [ready, isAuthenticated, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanIngredients = ingredients.map((s) => s.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);

    if (name.trim().length < 3) return setError("Le nom doit faire au moins 3 caractères.");
    if (dietId === "") return setError("Choisissez un régime.");
    if (cleanIngredients.length === 0) return setError("Ajoutez au moins un ingrédient.");
    if (cleanSteps.length === 0) return setError("Ajoutez au moins une étape.");

    setBusy(true);
    try {
      const recipe = await createRecipe({
        name: name.trim(),
        dietId: Number(dietId),
        description: description.trim() || undefined,
        image: image.trim() || undefined,
        ingredients: cleanIngredients,
        steps: cleanSteps,
      });
      router.push(`/recipes/${recipe.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Échec de la publication");
    } finally {
      setBusy(false);
    }
  }

  if (!ready || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 text-center text-[color:var(--color-muted)]">
        Vérification de votre session…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
      <header className="mb-8">
        <h1 className="font-display text-5xl font-black tracking-tight">
          Publier une <span className="text-[color:var(--color-coral)]">recette</span>
        </h1>
        <p className="mt-2 text-[color:var(--color-muted)]">
          Partagez votre création avec la communauté.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="space-y-7 rounded-[32px] bg-[color:var(--color-cream-card)] p-8 shadow-[var(--shadow-soft)]"
      >
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
            Nom de la recette
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tarte rustique aux pommes"
            className="w-full rounded-xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-4 py-3 text-sm outline-none focus:border-[color:var(--color-coral)]"
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
              Régime
            </span>
            <select
              value={dietId}
              onChange={(e) => setDietId(e.target.value ? Number(e.target.value) : "")}
              className="w-full rounded-xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-4 py-3 text-sm outline-none focus:border-[color:var(--color-coral)]"
            >
              {diets.length === 0 && <option value="">Aucun régime disponible</option>}
              {diets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
              Image (URL, optionnel)
            </span>
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://…"
              className="w-full rounded-xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-4 py-3 text-sm outline-none focus:border-[color:var(--color-coral)]"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
            Description (optionnel)
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="En quelques mots, qu'est-ce qui rend ce plat spécial ?"
            className="w-full resize-none rounded-xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-4 py-3 text-sm outline-none focus:border-[color:var(--color-coral)]"
          />
        </label>

        <DynamicList
          label="Ingrédients"
          placeholder="200 g de farine"
          items={ingredients}
          setItems={setIngredients}
        />
        <DynamicList
          label="Étapes"
          placeholder="Préchauffer le four à 180°C…"
          items={steps}
          setItems={setSteps}
          ordered
        />

        {error && (
          <p className="rounded-xl bg-[color:var(--color-blush)] px-4 py-3 text-sm text-[color:var(--color-coral-deep)]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn-primary w-full py-3.5 text-sm font-semibold disabled:opacity-60"
        >
          {busy ? "Publication…" : "Publier la recette"}
        </button>
      </form>
    </div>
  );
}
