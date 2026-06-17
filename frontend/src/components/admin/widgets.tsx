"use client";

import { useState } from "react";
import type { Role } from "@/lib/types";

/** Carte de statistique du tableau de bord. */
export function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number | string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-5 shadow-[var(--shadow-card)] ${
        accent
          ? "bg-[color:var(--color-coral)] text-white"
          : "bg-[color:var(--color-cream-card)]"
      }`}
    >
      <p
        className={`text-xs font-semibold uppercase tracking-widest ${
          accent ? "text-white/80" : "text-[color:var(--color-muted)]"
        }`}
      >
        {label}
      </p>
      <p className="mt-2 font-display text-4xl font-black leading-none">{value}</p>
    </div>
  );
}

/** Conteneur de section avec titre. */
export function Panel({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-[color:var(--color-cream-card)] p-6 shadow-[var(--shadow-card)]">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Badge de rôle coloré. */
export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
        role === "ADMIN"
          ? "bg-[color:var(--color-olive)] text-[color:var(--color-paper)]"
          : "bg-[color:var(--color-blush)] text-[color:var(--color-coral-deep)]"
      }`}
    >
      {role}
    </span>
  );
}

/**
 * Bouton d'action destructive avec confirmation EN LIGNE (deux temps).
 * Premier clic → "Confirmer ?", second clic → exécution. Annulation auto après 3 s.
 */
export function ConfirmButton({
  onConfirm,
  label = "Supprimer",
  confirmLabel = "Confirmer ?",
  className = "",
}: {
  onConfirm: () => void | Promise<void>;
  label?: string;
  confirmLabel?: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handle() {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3000);
      return;
    }
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setArmed(false);
    }
  }

  return (
    <button
      onClick={handle}
      disabled={busy}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
        armed
          ? "bg-[color:var(--color-coral-deep)] text-white"
          : "border border-[color:var(--color-paper-deep)] text-[color:var(--color-muted)] hover:border-[color:var(--color-coral)] hover:text-[color:var(--color-coral-deep)]"
      } ${className}`}
    >
      {busy ? "…" : armed ? confirmLabel : label}
    </button>
  );
}

/** Bandeau d'erreur. */
export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="mb-4 rounded-xl bg-[color:var(--color-blush)] px-4 py-3 text-sm text-[color:var(--color-coral-deep)]">
      {message}
    </p>
  );
}

/** État de chargement simple. */
export function Loader({ label = "Chargement…" }: { label?: string }) {
  return (
    <div className="py-16 text-center text-sm text-[color:var(--color-muted)]">{label}</div>
  );
}
