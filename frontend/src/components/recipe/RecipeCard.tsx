import Link from "next/link";
import type { Recipe } from "@/lib/types";
import { RecipeImage } from "./RecipeImage";

interface Props {
  recipe: Recipe;
  dietName?: string;
  priority?: boolean;
  index?: number;
}

// Carte serveur (aucun JS expédié hors de l'image à fallback).
export function RecipeCard({ recipe, dietName, priority, index = 0 }: Props) {
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="recipe-card group flex flex-col overflow-hidden rounded-[28px] animate-[rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both]"
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <RecipeImage
          src={recipe.image}
          alt={recipe.name}
          seed={recipe.name}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        {dietName && (
          <span className="absolute left-4 top-4 rounded-full bg-[color:var(--color-paper)]/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-olive)] backdrop-blur">
            {dietName}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-display text-2xl font-semibold leading-tight text-[color:var(--color-ink)] transition-colors group-hover:text-[color:var(--color-coral)]">
          {recipe.name}
        </h3>
        {recipe.description && (
          <p className="line-clamp-2 text-sm leading-relaxed text-[color:var(--color-muted)]">
            {recipe.description}
          </p>
        )}
        <div className="mt-auto flex items-center gap-4 pt-2 text-xs text-[color:var(--color-muted)]">
          <span>🥕 {recipe.ingredients.length} ingrédients</span>
          <span>👩‍🍳 {recipe.steps.length} étapes</span>
        </div>
      </div>
    </Link>
  );
}
