import Link from "next/link";
import type { Recipe } from "@/lib/types";
import { RecipeImage } from "@/components/recipe/RecipeImage";

// Hero éditorial inspiré du visuel : titre serif bicolore, sous-titre italique,
// blobs organiques en arrière-plan, image cadrée dans une forme organique.
export function Hero({ featured }: { featured?: Recipe }) {
  return (
    <section className="relative overflow-hidden">
      {/* Blobs d'ambiance */}
      <div
        className="blob pointer-events-none absolute -left-32 top-10 h-80 w-80 opacity-50 [animation:var(--animate-float)]"
        style={{ background: "radial-gradient(circle at 30% 30%, var(--color-blush), transparent 70%)" }}
        aria-hidden
      />
      <div
        className="blob pointer-events-none absolute right-[-6rem] top-40 h-72 w-72 opacity-40"
        style={{ background: "radial-gradient(circle at 60% 40%, rgba(244,84,60,0.35), transparent 70%)" }}
        aria-hidden
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-2 lg:pt-24">
        {/* Colonne texte */}
        <div className="animate-[rise_0.9s_cubic-bezier(0.16,1,0.3,1)_both]">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[color:var(--color-coral)]/30 bg-[color:var(--color-cream-card)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[color:var(--color-coral-deep)]">
            <span className="h-2 w-2 rounded-full bg-[color:var(--color-coral)]" />
            Le carnet de la communauté
          </p>

          <h1 className="font-display text-6xl font-black leading-[0.95] tracking-tight sm:text-7xl">
            <span className="text-[color:var(--color-ink)]">Cuisinez</span>{" "}
            <span className="text-[color:var(--color-coral)]">sans détour</span>
          </h1>

          <p className="mt-5 max-w-md font-display text-2xl italic text-[color:var(--color-olive-soft)]">
            chaque recette raconte une histoire à dévorer
          </p>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[color:var(--color-muted)]">
            Des plats du quotidien aux festins de fête, découvrez et partagez des
            recettes testées et approuvées par une communauté de gourmands.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/recipes" className="btn-primary px-7 py-3 text-sm font-semibold">
              Explorer les recettes
            </Link>
            <Link href="/new" className="btn-ghost px-7 py-3 text-sm font-semibold">
              Publier la mienne
            </Link>
          </div>
        </div>

        {/* Colonne visuelle : image dans un cadre + blob organique derrière */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            className="blob absolute inset-0 -z-0 scale-110"
            style={{ background: "linear-gradient(140deg, var(--color-coral), var(--color-blush))" }}
            aria-hidden
          />
          <div className="relative z-10 overflow-hidden rounded-[36px] bg-white p-3 shadow-[var(--shadow-soft)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
              {featured ? (
                <RecipeImage
                  src={featured.image}
                  alt={featured.name}
                  seed={featured.name}
                  priority
                  sizes="(max-width: 1024px) 90vw, 45vw"
                  className="h-full w-full"
                />
              ) : (
                <div
                  className="h-full w-full"
                  style={{ background: "linear-gradient(135deg,#f4543c,#fbdacf)" }}
                />
              )}
            </div>
            {featured && (
              <div className="absolute bottom-6 left-6 right-6 z-20 rounded-2xl bg-[color:var(--color-paper)]/92 p-4 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-widest text-[color:var(--color-coral-deep)]">
                  À la une
                </p>
                <Link
                  href={`/recipes/${featured.id}`}
                  className="font-display text-xl font-semibold leading-tight hover:text-[color:var(--color-coral)]"
                >
                  {featured.name}
                </Link>
              </div>
            )}
          </div>
          {/* Petites billes flottantes comme sur le visuel */}
          <span
            className="absolute -right-4 top-8 z-20 h-14 w-14 rounded-full"
            style={{ background: "linear-gradient(135deg,#f4543c,#d83f2a)" }}
            aria-hidden
          />
          <span
            className="absolute -bottom-3 left-10 z-20 h-9 w-9 rounded-full bg-[color:var(--color-blush)]"
            aria-hidden
          />
        </div>
      </div>
    </section>
  );
}
