// Squelette de chargement (streaming) pour la liste des recettes.
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="mb-10 h-14 w-72 animate-pulse rounded-2xl bg-[color:var(--color-paper-deep)]" />
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-[28px] bg-[color:var(--color-cream-card)] shadow-[var(--shadow-card)]">
            <div className="aspect-[4/3] animate-pulse bg-[color:var(--color-paper-deep)]" />
            <div className="space-y-3 p-6">
              <div className="h-6 w-3/4 animate-pulse rounded bg-[color:var(--color-paper-deep)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[color:var(--color-paper-deep)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
