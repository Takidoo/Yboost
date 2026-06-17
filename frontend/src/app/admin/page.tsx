"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchStats } from "@/lib/admin-api";
import type { AdminStats } from "@/lib/types";
import { Loader, Panel, RoleBadge, StatCard } from "@/components/admin/widgets";

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((s) => active && setStats(s))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  if (error) return <p className="text-[color:var(--color-coral-deep)]">{error}</p>;
  if (!stats) return <Loader label="Calcul des statistiques…" />;

  const { totals } = stats;
  const maxDiet = Math.max(1, ...stats.dietDistribution.map((d) => d.count));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-4xl font-black tracking-tight">
          Tableau de <span className="text-[color:var(--color-coral)]">bord</span>
        </h1>
        <p className="mt-1 text-[color:var(--color-muted)]">
          Vue d’ensemble de l’activité du site.
        </p>
      </header>

      {/* Compteurs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Utilisateurs" value={totals.users} accent />
        <StatCard label="Recettes" value={totals.recipes} />
        <StatCard label="Commentaires" value={totals.comments} />
        <StatCard label="J’aime" value={totals.likes} />
        <StatCard label="Catégories" value={totals.diets} />
        <StatCard label="Admins" value={totals.admins} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Derniers inscrits */}
        <Panel title="Derniers inscrits" description="Les 5 comptes les plus récents.">
          <ul className="divide-y divide-[color:var(--color-paper-deep)]">
            {stats.recentUsers.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{u.name}</p>
                  <p className="truncate text-xs text-[color:var(--color-muted)]">{u.email}</p>
                </div>
                <RoleBadge role={u.role} />
              </li>
            ))}
            {stats.recentUsers.length === 0 && (
              <li className="py-3 text-sm text-[color:var(--color-muted)]">Aucun utilisateur.</li>
            )}
          </ul>
          <Link
            href="/admin/users"
            className="mt-4 inline-block text-sm font-semibold text-[color:var(--color-coral-deep)] hover:underline"
          >
            Gérer les utilisateurs →
          </Link>
        </Panel>

        {/* Recettes récentes */}
        <Panel title="Recettes récentes" description="Les dernières publications.">
          <ul className="divide-y divide-[color:var(--color-paper-deep)]">
            {stats.recentRecipes.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                <Link
                  href={`/recipes/${r.id}`}
                  className="min-w-0 truncate text-sm font-semibold hover:text-[color:var(--color-coral)]"
                >
                  {r.name}
                </Link>
                <span className="shrink-0 text-xs text-[color:var(--color-muted)]">
                  par {r.User.name}
                </span>
              </li>
            ))}
            {stats.recentRecipes.length === 0 && (
              <li className="py-3 text-sm text-[color:var(--color-muted)]">Aucune recette.</li>
            )}
          </ul>
        </Panel>

        {/* Top recettes */}
        <Panel title="Recettes les plus aimées" description="Classement par nombre de j’aime.">
          <ol className="space-y-3">
            {stats.topRecipes.map((r, i) => (
              <li key={r.id} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-blush)] font-display text-sm font-bold text-[color:var(--color-coral-deep)]">
                  {i + 1}
                </span>
                <Link
                  href={`/recipes/${r.id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium hover:text-[color:var(--color-coral)]"
                >
                  {r.name}
                </Link>
                <span className="shrink-0 text-xs text-[color:var(--color-muted)]">
                  ❤️ {r._count.likes} · 💬 {r._count.comments}
                </span>
              </li>
            ))}
            {stats.topRecipes.length === 0 && (
              <li className="text-sm text-[color:var(--color-muted)]">Aucune donnée.</li>
            )}
          </ol>
        </Panel>

        {/* Répartition par catégorie */}
        <Panel title="Répartition par catégorie" description="Nombre de recettes par régime.">
          <ul className="space-y-3">
            {stats.dietDistribution.map((d) => (
              <li key={d.dietId}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-[color:var(--color-muted)]">{d.count}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[color:var(--color-paper-deep)]">
                  <div
                    className="h-full rounded-full bg-[color:var(--color-coral)]"
                    style={{ width: `${(d.count / maxDiet) * 100}%` }}
                  />
                </div>
              </li>
            ))}
            {stats.dietDistribution.length === 0 && (
              <li className="text-sm text-[color:var(--color-muted)]">Aucune recette catégorisée.</li>
            )}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
