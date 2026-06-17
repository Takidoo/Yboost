import Link from "next/link";
import type { Metadata } from "next";
import { getDiets, getRecipes } from "@/lib/api";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { SearchBar } from "@/components/recipe/SearchBar";

export const metadata: Metadata = {
  title: "Toutes les recettes",
  description: "Recherchez et filtrez l'ensemble des recettes de la communauté Yboost.",
};

interface Props {
  searchParams: Promise<{ diet?: string; q?: string }>;
}

// Liste avec recherche par nom + filtre régime, traités côté backend.
// Le rendu reste un Server Component : le HTML final est déjà filtré.
export default async function RecipesPage({ searchParams }: Props) {
  const { diet, q } = await searchParams;
  const selectedDiet = diet ? Number(diet) : null;
  const query = q?.trim() ?? "";

  const [recipes, diets] = await Promise.all([
    getRecipes({
      limit: 50,
      search: query || undefined,
      dietId: selectedDiet ?? undefined,
    }).catch(() => []),
    getDiets().catch(() => []),
  ]);

  const dietMap = new Map(diets.map((d) => [d.id, d.name]));

  // Conserve le filtre régime actif dans les liens de recherche, et vice-versa.
  const buildDietHref = (id: number | null) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (id) params.set("diet", String(id));
    const qs = params.toString();
    return qs ? `/recipes?${qs}` : "/recipes";
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <header className="mb-8">
        <h1 className="font-display text-5xl font-black tracking-tight sm:text-6xl">
          Le <span className="text-[color:var(--color-coral)]">garde-manger</span>
        </h1>
        <p className="mt-3 max-w-xl text-[color:var(--color-muted)]">
          {recipes.length} recette{recipes.length > 1 ? "s" : ""}
          {query && (
            <>
              {" "}
              pour «{" "}
              <span className="font-semibold text-[color:var(--color-ink)]">{query}</span> »
            </>
          )}
          . Cherchez par nom ou filtrez par régime.
        </p>
      </header>

      {/* Barre de recherche */}
      <div className="mb-6 max-w-2xl">
        <SearchBar initialQuery={query} dietId={selectedDiet ? String(selectedDiet) : null} />
      </div>

      {/* Filtres régimes */}
      {diets.length > 0 && (
        <div className="mb-10 flex flex-wrap gap-3">
          <FilterPill href={buildDietHref(null)} active={!selectedDiet} label="Tout" />
          {diets.map((d) => (
            <FilterPill
              key={d.id}
              href={buildDietHref(d.id)}
              active={selectedDiet === d.id}
              label={d.name}
            />
          ))}
        </div>
      )}

      {recipes.length > 0 ? (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe, i) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              dietName={dietMap.get(recipe.dietId)}
              index={i}
              priority={i < 3}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[32px] border border-dashed border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)] px-8 py-16 text-center">
          <p className="font-display text-2xl font-semibold">
            {query ? "Aucun résultat 🔍" : "Rien dans cette catégorie 🥦"}
          </p>
          <p className="mt-2 text-[color:var(--color-muted)]">
            {query
              ? `Aucune recette ne correspond à « ${query} ».`
              : "Essayez un autre régime."}
          </p>
          <Link href="/recipes" className="btn-ghost mt-6 inline-block px-6 py-2.5 text-sm font-semibold">
            Réinitialiser
          </Link>
        </div>
      )}
    </div>
  );
}

function FilterPill({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={
        active
          ? "rounded-full bg-[color:var(--color-ink)] px-5 py-2 text-sm font-semibold text-[color:var(--color-paper)]"
          : "rounded-full border border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)] px-5 py-2 text-sm font-medium text-[color:var(--color-ink-soft)] transition-colors hover:border-[color:var(--color-coral)] hover:text-[color:var(--color-coral-deep)]"
      }
    >
      {label}
    </Link>
  );
}
