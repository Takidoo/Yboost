import Link from "next/link";
import { getDiets, getRecipes } from "@/lib/api";
import { Hero } from "@/components/home/Hero";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import type { Diet } from "@/lib/types";

// Page d'accueil = Server Component. Les données sont récupérées sur le serveur
// (cache ISR), aucune requête côté client au chargement initial.
export default async function HomePage() {
  // Récupération parallèle (recettes + régimes) pour limiter la latence.
  const [recipes, diets] = await Promise.all([
    getRecipes({ limit: 7 }).catch(() => []),
    getDiets().catch(() => [] as Diet[]),
  ]);

  const dietMap = new Map(diets.map((d) => [d.id, d.name]));
  const featured = recipes[0];
  const rest = recipes.slice(1, 7);

  return (
    <>
      <Hero featured={featured} />

      {/* Bande "comment ça marche" */}
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid gap-6 rounded-[32px] bg-[color:var(--color-olive)] px-8 py-10 text-[color:var(--color-paper)] sm:grid-cols-3">
          {[
            { n: "01", t: "Découvrez", d: "Parcourez des centaines de recettes filtrées par régime." },
            { n: "02", t: "Cuisinez", d: "Des étapes claires, des ingrédients précis, zéro prise de tête." },
            { n: "03", t: "Partagez", d: "Aimez, commentez et publiez vos propres créations." },
          ].map((item) => (
            <div key={item.n}>
              <p className="font-display text-4xl font-black text-[color:var(--color-coral)]">
                {item.n}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold">{item.t}</h3>
              <p className="mt-1 text-sm text-[color:var(--color-paper)]/80">{item.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recettes en vedette */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Fraîchement <span className="text-[color:var(--color-coral)]">mijoté</span>
            </h2>
            <p className="mt-2 text-[color:var(--color-muted)]">
              Les dernières recettes ajoutées par la communauté.
            </p>
          </div>
          <Link
            href="/recipes"
            className="hidden shrink-0 text-sm font-semibold text-[color:var(--color-coral-deep)] hover:underline sm:block"
          >
            Tout voir →
          </Link>
        </div>

        {rest.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((recipe, i) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                dietName={dietMap.get(recipe.dietId)}
                index={i}
              />
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </section>
    </>
  );
}

function EmptyState() {
  return (
    <div className="rounded-[32px] border border-dashed border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)] px-8 py-16 text-center">
      <p className="font-display text-2xl font-semibold">Le four est encore froid 🍳</p>
      <p className="mt-2 text-[color:var(--color-muted)]">
        Aucune recette pour l’instant. Lancez le bal en publiant la première !
      </p>
      <Link href="/new" className="btn-primary mt-6 inline-block px-6 py-3 text-sm font-semibold">
        Publier une recette
      </Link>
    </div>
  );
}
