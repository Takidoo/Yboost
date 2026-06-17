"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface Props {
  /** Valeur initiale (depuis l'URL, rendue côté serveur). */
  initialQuery: string;
  /** Filtre régime courant, conservé dans l'URL lors de la recherche. */
  dietId: string | null;
}

// Barre de recherche : met à jour l'URL (?q=) avec un debounce, ce qui relance
// le Server Component sans rechargement complet de page.
export function SearchBar({ initialQuery, dietId }: Props) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const first = useRef(true);

  useEffect(() => {
    // Ne pas re-naviguer au montage si rien n'a changé.
    if (first.current) {
      first.current = false;
      return;
    }
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (value.trim()) params.set("q", value.trim());
      if (dietId) params.set("diet", dietId);
      const qs = params.toString();
      router.replace(qs ? `/recipes?${qs}` : "/recipes", { scroll: false });
    }, 300);

    return () => clearTimeout(timer);
  }, [value, dietId, router]);

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[color:var(--color-muted)]">
        {/* loupe (svg inline, pas de dépendance) */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" strokeLinecap="round" />
        </svg>
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Rechercher une recette par nom…"
        aria-label="Rechercher une recette"
        className="w-full rounded-full border border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)] py-4 pl-14 pr-6 text-base outline-none shadow-[var(--shadow-card)] transition-colors focus:border-[color:var(--color-coral)]"
      />
      {value && (
        <button
          onClick={() => setValue("")}
          aria-label="Effacer la recherche"
          className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[color:var(--color-muted)] hover:text-[color:var(--color-coral-deep)]"
        >
          ✕
        </button>
      )}
    </div>
  );
}
