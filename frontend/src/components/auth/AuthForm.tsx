"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/client-api";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { login, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (isRegister) await register(name, email, password);
      else await login(email, password);
      router.push("/recipes");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative mx-auto flex min-h-[78vh] max-w-6xl items-center px-5 py-12 sm:px-8">
      {/* Blobs d'ambiance */}
      <div
        className="blob pointer-events-none absolute -left-24 top-10 h-72 w-72 opacity-40"
        style={{ background: "radial-gradient(circle, var(--color-blush), transparent 70%)" }}
        aria-hidden
      />

      <div className="grid w-full gap-12 lg:grid-cols-2 lg:items-center">
        {/* Accroche éditoriale */}
        <div className="hidden lg:block">
          <p className="font-display text-2xl italic text-[color:var(--color-olive-soft)]">
            {isRegister ? "rejoignez la table" : "bon retour en cuisine"}
          </p>
          <h1 className="mt-3 font-display text-6xl font-black leading-[0.95] tracking-tight">
            {isRegister ? (
              <>
                Créez votre <span className="text-[color:var(--color-coral)]">carnet</span>
              </>
            ) : (
              <>
                Ravis de vous <span className="text-[color:var(--color-coral)]">revoir</span>
              </>
            )}
          </h1>
          <p className="mt-6 max-w-sm text-[color:var(--color-muted)]">
            Likez vos recettes favorites, commentez, et publiez vos propres
            créations culinaires en quelques clics.
          </p>
        </div>

        {/* Carte formulaire */}
        <div className="relative z-10 mx-auto w-full max-w-md rounded-[32px] bg-[color:var(--color-cream-card)] p-8 shadow-[var(--shadow-soft)] sm:p-10">
          <h2 className="font-display text-3xl font-bold">
            {isRegister ? "Inscription" : "Connexion"}
          </h2>
          <p className="mt-1 text-sm text-[color:var(--color-muted)]">
            {isRegister ? "Quelques secondes suffisent." : "Heureux de vous retrouver."}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {isRegister && (
              <Field
                label="Nom"
                type="text"
                value={name}
                onChange={setName}
                placeholder="Auguste Gusteau"
                autoComplete="name"
                minLength={3}
              />
            )}
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="vous@exemple.fr"
              autoComplete="email"
            />
            <Field
              label="Mot de passe"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="8 caractères minimum"
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={8}
            />

            {error && (
              <p className="rounded-xl bg-[color:var(--color-blush)] px-4 py-3 text-sm text-[color:var(--color-coral-deep)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-primary w-full py-3.5 text-sm font-semibold disabled:opacity-60"
            >
              {busy ? "Un instant…" : isRegister ? "Créer mon compte" : "Se connecter"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[color:var(--color-muted)]">
            {isRegister ? "Déjà un compte ? " : "Pas encore de compte ? "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-semibold text-[color:var(--color-coral-deep)] hover:underline"
            >
              {isRegister ? "Se connecter" : "S’inscrire"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[color:var(--color-muted)]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        className="w-full rounded-xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-4 py-3 text-sm outline-none transition-colors focus:border-[color:var(--color-coral)]"
      />
    </label>
  );
}
