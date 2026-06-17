"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { ApiError, createComment, deleteComment } from "@/lib/client-api";
import type { Comment } from "@/lib/types";

interface Props {
  recipeId: string;
  initialComments: Comment[];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function CommentSection({ recipeId, initialComments }: Props) {
  const { isAuthenticated, userId, profile } = useAuth();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const created = await createComment(recipeId, content.trim());
      // Le backend renvoie le commentaire sans la relation User : on la complète
      // localement avec le profil courant pour un affichage immédiat.
      setComments((prev) => [
        {
          id: created.id,
          content: created.content,
          postedAt: created.postedAt,
          User: { id: userId ?? "", name: profile?.name ?? "Moi" },
        },
        ...prev,
      ]);
      setContent("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Impossible de publier le commentaire");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    const snapshot = comments;
    setComments((prev) => prev.filter((c) => c.id !== id)); // optimiste
    try {
      await deleteComment(id);
    } catch {
      setComments(snapshot); // rollback
    }
  }

  return (
    <section className="mt-16">
      <h2 className="font-display text-3xl font-bold">
        Commentaires{" "}
        <span className="text-[color:var(--color-muted)]">({comments.length})</span>
      </h2>

      {/* Formulaire */}
      {isAuthenticated ? (
        <form onSubmit={submit} className="mt-6">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder="Partagez votre avis, une astuce, une variante…"
            className="w-full resize-none rounded-2xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)] px-5 py-4 text-sm outline-none transition-colors focus:border-[color:var(--color-coral)]"
          />
          {error && <p className="mt-2 text-sm text-[color:var(--color-coral-deep)]">{error}</p>}
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={busy || !content.trim()}
              className="btn-primary px-6 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {busy ? "Publication…" : "Publier"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 rounded-2xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)] px-6 py-5 text-sm text-[color:var(--color-muted)]">
          <Link href="/login" className="font-semibold text-[color:var(--color-coral-deep)] hover:underline">
            Connectez-vous
          </Link>{" "}
          pour rejoindre la conversation.
        </div>
      )}

      {/* Liste */}
      <ul className="mt-8 space-y-5">
        {comments.length === 0 && (
          <li className="text-sm text-[color:var(--color-muted)]">
            Soyez le premier à commenter cette recette.
          </li>
        )}
        {comments.map((c) => (
          <li
            key={c.id}
            className="rounded-2xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-cream-card)] px-6 py-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--color-blush)] font-display text-sm font-bold text-[color:var(--color-coral-deep)]">
                  {c.User.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="text-sm font-semibold">{c.User.name}</p>
                  <p className="text-xs text-[color:var(--color-muted)]">{formatDate(c.postedAt)}</p>
                </div>
              </div>
              {userId === c.User.id && (
                <button
                  onClick={() => remove(c.id)}
                  className="text-xs text-[color:var(--color-muted)] hover:text-[color:var(--color-coral-deep)]"
                >
                  Supprimer
                </button>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[color:var(--color-ink-soft)]">
              {c.content}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
