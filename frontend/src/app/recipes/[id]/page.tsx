import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getComments, getDiets, getLikes, getRecipe } from "@/lib/api";
import { RecipeImage } from "@/components/recipe/RecipeImage";
import { LikeButton } from "@/components/recipe/LikeButton";
import { CommentSection } from "@/components/recipe/CommentSection";

interface Props {
  params: Promise<{ id: string }>;
}

// Métadonnées dynamiques par recette (SEO / partage).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const recipe = await getRecipe(id);
  if (!recipe) return { title: "Recette introuvable" };
  return {
    title: recipe.name,
    description: recipe.description ?? `La recette « ${recipe.name} » sur Yboost.`,
  };
}

export default async function RecipeDetailPage({ params }: Props) {
  const { id } = await params;

  const recipe = await getRecipe(id);
  if (!recipe) notFound();

  // Données secondaires en parallèle (catégorie, commentaires, likes).
  const [diets, comments, likes] = await Promise.all([
    getDiets().catch(() => []),
    getComments(id).catch(() => []),
    getLikes(id).catch(() => []),
  ]);

  const dietName = diets.find((d) => d.id === recipe.dietId)?.name;
  const likerIds = likes.map((l) => l.User.id);

  return (
    <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
      <Link
        href="/recipes"
        className="text-sm font-medium text-[color:var(--color-muted)] hover:text-[color:var(--color-coral-deep)]"
      >
        ← Retour aux recettes
      </Link>

      {/* En-tête */}
      <header className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          {dietName && (
            <span className="inline-block rounded-full bg-[color:var(--color-olive)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[color:var(--color-paper)]">
              {dietName}
            </span>
          )}
          <h1 className="mt-4 font-display text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl">
            {recipe.name}
          </h1>
          {recipe.description && (
            <p className="mt-5 text-lg leading-relaxed text-[color:var(--color-ink-soft)]">
              {recipe.description}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <LikeButton
              recipeId={recipe.id}
              initialCount={likes.length}
              initialLikerIds={likerIds}
            />
            <div className="flex gap-6 text-sm text-[color:var(--color-muted)]">
              <span>🥕 {recipe.ingredients.length} ingrédients</span>
              <span>👩‍🍳 {recipe.steps.length} étapes</span>
            </div>
          </div>
        </div>

        {/* Visuel cadré dans un blob */}
        <div className="relative mx-auto w-full max-w-sm">
          <div
            className="blob absolute inset-0 scale-105"
            style={{ background: "linear-gradient(140deg, var(--color-coral), var(--color-blush))" }}
            aria-hidden
          />
          <div className="relative overflow-hidden rounded-[32px] bg-white p-2.5 shadow-[var(--shadow-soft)]">
            <div className="relative aspect-square overflow-hidden rounded-[24px]">
              <RecipeImage
                src={recipe.image}
                alt={recipe.name}
                seed={recipe.name}
                priority
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Corps : ingrédients + étapes */}
      <div className="mt-16 grid gap-12 lg:grid-cols-[0.9fr_1.4fr]">
        {/* Ingrédients */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-display text-3xl font-bold">Ingrédients</h2>
          <ul className="mt-5 space-y-3">
            {recipe.ingredients.map((ing, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl bg-[color:var(--color-cream-card)] px-4 py-3 text-sm shadow-[var(--shadow-card)]"
              >
                <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-[color:var(--color-coral)]" />
                <span className="text-[color:var(--color-ink-soft)]">{ing}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Étapes */}
        <div>
          <h2 className="font-display text-3xl font-bold">Préparation</h2>
          <ol className="mt-5 space-y-6">
            {recipe.steps.map((step, i) => (
              <li key={i} className="flex gap-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-coral)] font-display text-lg font-bold text-white">
                  {i + 1}
                </span>
                <p className="pt-1.5 leading-relaxed text-[color:var(--color-ink-soft)]">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Commentaires */}
      <CommentSection recipeId={recipe.id} initialComments={comments} />
    </article>
  );
}
