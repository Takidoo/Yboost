"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: "▣", exact: true },
  { href: "/admin/users", label: "Utilisateurs", icon: "◍" },
  { href: "/admin/recipes", label: "Recettes", icon: "🍲" },
  { href: "/admin/comments", label: "Commentaires", icon: "💬" },
  { href: "/admin/diets", label: "Catégories", icon: "🏷" },
];

// Coquille du panneau d'administration : garde de route + barre latérale.
// Le rôle est lu depuis le JWT décodé (contexte d'auth) ; le backend revérifie
// de toute façon à chaque appel.
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { ready, isAuthenticated, role, profile, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Redirection des non-admins une fois la session hydratée.
  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated) router.replace("/login");
    else if (role !== "ADMIN") router.replace("/");
  }, [ready, isAuthenticated, role, router]);

  if (!ready || !isAuthenticated || role !== "ADMIN") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-[color:var(--color-muted)]">
        Vérification des droits d’accès…
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl gap-0 px-0 sm:px-4">
      {/* Barre latérale */}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col justify-between rounded-3xl bg-[color:var(--color-olive)] p-6 text-[color:var(--color-paper)] lg:flex">
        <div>
          <p className="font-display text-xl font-bold">
            Admin<span className="text-[color:var(--color-coral)]">.</span>
          </p>
          <p className="mt-1 text-xs text-[color:var(--color-paper)]/60">
            Pilotage du site
          </p>

          <nav className="mt-8 space-y-1">
            {NAV.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[color:var(--color-coral)] text-white"
                      : "text-[color:var(--color-paper)]/80 hover:bg-white/10"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/15 pt-4">
          <p className="text-sm font-semibold">{profile?.name}</p>
          <p className="truncate text-xs text-[color:var(--color-paper)]/60">{profile?.email}</p>
          <div className="mt-3 flex flex-col gap-2">
            <Link href="/" className="text-xs text-[color:var(--color-paper)]/70 hover:text-white">
              ← Retour au site
            </Link>
            <button
              onClick={logout}
              className="w-fit rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </aside>

      {/* Contenu + nav mobile */}
      <div className="min-w-0 flex-1 px-5 py-8 sm:px-6">
        {/* Onglets mobiles */}
        <nav className="mb-6 flex gap-2 overflow-x-auto lg:hidden">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
                  active
                    ? "bg-[color:var(--color-ink)] text-[color:var(--color-paper)]"
                    : "border border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {children}
      </div>
    </div>
  );
}
