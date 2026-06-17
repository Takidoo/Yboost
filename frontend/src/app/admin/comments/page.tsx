"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteAdminComment, fetchAdminComments } from "@/lib/admin-api";
import type { AdminComment } from "@/lib/types";
import { ConfirmButton, ErrorBanner, Loader, Panel } from "@/components/admin/widgets";

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<AdminComment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminComments()
      .then((c) => active && setComments(c))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  async function remove(c: AdminComment) {
    setError(null);
    try {
      await deleteAdminComment(c.id);
      setComments((prev) => prev?.filter((x) => x.id !== c.id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la suppression");
    }
  }

  if (error && !comments) return <ErrorBanner message={error} />;
  if (!comments) return <Loader label="Chargement des commentaires…" />;

  return (
    <Panel
      title="Commentaires"
      description={`${comments.length} commentaire${comments.length > 1 ? "s" : ""}. Modérez les contenus inappropriés.`}
    >
      <ErrorBanner message={error} />

      <ul className="space-y-3">
        {comments.map((c) => (
          <li
            key={c.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-[color:var(--color-paper-deep)] bg-[color:var(--color-paper)] px-5 py-4"
          >
            <div className="min-w-0">
              <p className="text-sm leading-relaxed text-[color:var(--color-ink-soft)]">
                {c.content}
              </p>
              <p className="mt-2 text-xs text-[color:var(--color-muted)]">
                <span className="font-semibold text-[color:var(--color-ink)]">{c.User.name}</span>
                {" · sur "}
                <Link
                  href={`/recipes/${c.Recipe.id}`}
                  className="font-medium text-[color:var(--color-coral-deep)] hover:underline"
                >
                  {c.Recipe.name}
                </Link>
                {" · "}
                {new Date(c.postedAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
            <ConfirmButton onConfirm={() => remove(c)} label="Supprimer" />
          </li>
        ))}
        {comments.length === 0 && (
          <li className="py-8 text-center text-sm text-[color:var(--color-muted)]">
            Aucun commentaire pour le moment.
          </li>
        )}
      </ul>
    </Panel>
  );
}
