"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { deleteUser, fetchUsers, updateUserRole } from "@/lib/admin-api";
import type { AdminUser } from "@/lib/types";
import { ConfirmButton, ErrorBanner, Loader, Panel, RoleBadge } from "@/components/admin/widgets";

export default function AdminUsersPage() {
  const { userId: myId } = useAuth();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchUsers()
      .then((u) => active && setUsers(u))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  async function toggleRole(u: AdminUser) {
    setError(null);
    const next = u.role === "ADMIN" ? "USER" : "ADMIN";
    try {
      const updated = await updateUserRole(u.id, next);
      setUsers((prev) => prev?.map((x) => (x.id === u.id ? { ...x, role: updated.role } : x)) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec du changement de rôle");
    }
  }

  async function remove(u: AdminUser) {
    setError(null);
    try {
      await deleteUser(u.id);
      setUsers((prev) => prev?.filter((x) => x.id !== u.id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la suppression");
    }
  }

  if (error && !users) return <ErrorBanner message={error} />;
  if (!users) return <Loader label="Chargement des utilisateurs…" />;

  return (
    <Panel
      title="Utilisateurs"
      description={`${users.length} compte${users.length > 1 ? "s" : ""} enregistré${users.length > 1 ? "s" : ""}.`}
    >
      <ErrorBanner message={error} />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-[color:var(--color-paper-deep)] text-left text-xs uppercase tracking-widest text-[color:var(--color-muted)]">
              <th className="py-3 pr-4 font-semibold">Nom</th>
              <th className="py-3 pr-4 font-semibold">Email</th>
              <th className="py-3 pr-4 font-semibold">Rôle</th>
              <th className="py-3 pr-4 font-semibold">Contenus</th>
              <th className="py-3 pr-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === myId;
              return (
                <tr
                  key={u.id}
                  className="border-b border-[color:var(--color-paper-deep)]/60 last:border-0"
                >
                  <td className="py-3 pr-4 font-semibold">
                    {u.name}
                    {isSelf && (
                      <span className="ml-2 text-xs font-normal text-[color:var(--color-muted)]">
                        (vous)
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-[color:var(--color-ink-soft)]">{u.email}</td>
                  <td className="py-3 pr-4">
                    <RoleBadge role={u.role} />
                  </td>
                  <td className="py-3 pr-4 text-xs text-[color:var(--color-muted)]">
                    {u._count.Recipe} rec. · {u._count.Comment} com. · {u._count.Like} ♥
                  </td>
                  <td className="py-3 pr-0">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => toggleRole(u)}
                        disabled={isSelf}
                        title={isSelf ? "Action impossible sur votre propre compte" : undefined}
                        className="rounded-full border border-[color:var(--color-paper-deep)] px-3 py-1.5 text-xs font-semibold text-[color:var(--color-ink-soft)] transition-colors hover:border-[color:var(--color-olive)] hover:text-[color:var(--color-olive)] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {u.role === "ADMIN" ? "Rétrograder" : "Promouvoir admin"}
                      </button>
                      {!isSelf && (
                        <ConfirmButton onConfirm={() => remove(u)} label="Supprimer" />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
