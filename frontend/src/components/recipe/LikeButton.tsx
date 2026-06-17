"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useAuth } from "@/lib/auth-context";
import { ApiError, likeRecipe, unlikeRecipe } from "@/lib/client-api";

interface Props {
  recipeId: string;
  initialCount: number;
  /** Ids des utilisateurs ayant déjà liké (pour pré-calculer l'état). */
  initialLikerIds: string[];
}

// Bouton "j'aime" optimiste : met à jour l'UI immédiatement, rollback si erreur.
export function LikeButton({ recipeId, initialCount, initialLikerIds }: Props) {
  const { isAuthenticated, userId } = useAuth();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const likedInitially = useMemo(
    () => (userId ? initialLikerIds.includes(userId) : false),
    [userId, initialLikerIds],
  );

  const [liked, setLiked] = useState(likedInitially);
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState<string | null>(null);

  // L'auth est hydratée de façon asynchrone : au 1er rendu `userId` est null, donc
  // `likedInitially` vaut false. Quand l'id arrive, on resynchronise l'état (sinon
  // un utilisateur ayant déjà liké verrait un cœur vide → clic → 409). N'écrase
  // pas une action utilisateur car `likedInitially` ne change qu'à l'hydratation.
  useEffect(() => {
    setLiked(likedInitially);
  }, [likedInitially]);

  async function toggle() {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    setError(null);
    const next = !liked;
    // Mise à jour optimiste
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));

    try {
      if (next) await likeRecipe(recipeId);
      else await unlikeRecipe(recipeId);
    } catch (e) {
      // Rollback
      setLiked(!next);
      setCount((c) => c + (next ? -1 : 1));
      setError(e instanceof ApiError ? e.message : "Une erreur est survenue");
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        onClick={() => startTransition(toggle)}
        disabled={pending}
        aria-pressed={liked}
        className={
          liked
            ? "btn-primary flex items-center gap-2 px-6 py-3 text-sm font-semibold"
            : "btn-ghost flex items-center gap-2 px-6 py-3 text-sm font-semibold"
        }
      >
        <span className={liked ? "scale-110 transition-transform" : "transition-transform"}>
          {liked ? "❤️" : "🤍"}
        </span>
        {count} j’aime
      </button>
      {error && <span className="text-xs text-[color:var(--color-coral-deep)]">{error}</span>}
    </div>
  );
}
