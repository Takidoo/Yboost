import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper-deep)]/40">
      {/* Blob décoratif */}
      <div
        className="blob pointer-events-none absolute -right-16 -top-20 h-64 w-64 opacity-30"
        style={{
          background:
            "linear-gradient(135deg, var(--color-coral), var(--color-blush))",
        }}
        aria-hidden
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold">
            <span className="text-[color:var(--color-coral)]">R</span>ecette Du monde
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[color:var(--color-muted)]">
            Le carnet de recettes vivant. Mijoté avec amour, partagé sans
            modération.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
            Explorer
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/recipes" className="hover:text-[color:var(--color-coral)]">
                Toutes les recettes
              </Link>
            </li>
            <li>
              <Link href="/new" className="hover:text-[color:var(--color-coral)]">
                Publier une recette
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-[color:var(--color-coral)]">
                Créer un compte
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
            Suivez-nous
          </h3>
          <ul className="mt-4 flex gap-4 text-sm text-[color:var(--color-ink-soft)]">
            <li className="hover:text-[color:var(--color-coral)]">Instagram</li>
            <li className="hover:text-[color:var(--color-coral)]">Pinterest</li>
            <li className="hover:text-[color:var(--color-coral)]">YouTube</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[color:var(--color-paper-deep)] px-5 py-5 text-center text-xs text-[color:var(--color-muted)] sm:px-8">
        © {new Date().getFullYear()} Yboost — Fait maison, en France.
      </div>
    </footer>
  );
}
