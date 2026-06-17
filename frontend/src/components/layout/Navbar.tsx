"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/recipes", label: "Recettes" },
  { href: "/new", label: "Publier" },
];

export function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, profile, logout, ready, role } = useAuth();
  const [open, setOpen] = useState(false);

  const isAdmin = ready && role === "ADMIN";

  return (
    <header className="sticky top-0 z-50 border-b border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)]/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        {/* Logotype façon "Fruit·opia" : bicolore. */}
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
          <span className="text-[color:var(--color-coral)]">R</span>
          <span className="text-[color:var(--color-ink)]">ecette du monde</span>
        </Link>

        {/* Liens desktop */}
        <ul className="hidden items-center gap-9 md:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  data-active={active}
                  className="nav-link text-sm font-medium text-[color:var(--color-ink-soft)] transition-colors hover:text-[color:var(--color-ink)]"
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          {isAdmin && (
            <li>
              <Link
                href="/admin"
                data-active={pathname.startsWith("/admin")}
                className="nav-link text-sm font-semibold text-[color:var(--color-coral-deep)] transition-colors hover:text-[color:var(--color-coral)]"
              >
                Admin
              </Link>
            </li>
          )}
        </ul>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {ready && isAuthenticated ? (
            <>
              <span className="text-sm text-[color:var(--color-muted)]">
                Bonjour,{" "}
                <span className="font-semibold text-[color:var(--color-ink)]">
                  {profile?.name ?? "chef"}
                </span>
              </span>
              <button
                onClick={logout}
                className="btn-ghost px-4 py-2 text-sm font-semibold"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[color:var(--color-ink-soft)] hover:text-[color:var(--color-ink)]"
              >
                Connexion
              </Link>
              <Link href="/register" className="btn-primary px-5 py-2 text-sm font-semibold">
                Rejoindre
              </Link>
            </>
          )}
        </div>

        {/* Burger mobile */}
        <button
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--color-paper-deep)] md:hidden"
        >
          <span className="grid grid-cols-2 gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-[2px] bg-[color:var(--color-ink)]"
              />
            ))}
          </span>
        </button>
      </nav>

      {/* Menu mobile déroulant */}
      {open && (
        <div className="border-t border-[color:var(--color-paper-deep)] px-5 py-4 md:hidden">
          <ul className="flex flex-col gap-3">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block py-1 text-base font-medium text-[color:var(--color-ink-soft)]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {isAdmin && (
              <li>
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="block py-1 text-base font-semibold text-[color:var(--color-coral-deep)]"
                >
                  Admin
                </Link>
              </li>
            )}
            <li className="mt-2 flex gap-3">
              {isAuthenticated ? (
                <button onClick={logout} className="btn-ghost px-4 py-2 text-sm font-semibold">
                  Déconnexion
                </button>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="btn-ghost px-4 py-2 text-sm font-semibold">
                    Connexion
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="btn-primary px-4 py-2 text-sm font-semibold">
                    Rejoindre
                  </Link>
                </>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
