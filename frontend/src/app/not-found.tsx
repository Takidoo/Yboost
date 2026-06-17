import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-8xl font-black text-[color:var(--color-coral)]">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">Plat introuvable</h1>
      <p className="mt-3 text-[color:var(--color-muted)]">
        Cette page a dû passer à la casserole. Revenez à la carte.
      </p>
      <Link href="/" className="btn-primary mt-8 px-6 py-3 text-sm font-semibold">
        Retour à l’accueil
      </Link>
    </div>
  );
}
