"use client";

import { useState } from "react";

interface Props {
  src: string | null;
  alt: string;
  /** Donne un point de départ déterministe au dégradé de secours. */
  seed?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

// Dégradés de secours (image absente, URL d'exemple, hôte non-https, ou échec de chargement).
const FALLBACKS = [
  "linear-gradient(135deg, #f4543c, #fbdacf)",
  "linear-gradient(135deg, #3a4a2e, #6c7a55)",
  "linear-gradient(135deg, #f0a04b, #fbdacf)",
  "linear-gradient(135deg, #d83f2a, #f4543c)",
];

function isUsable(src: string | null): src is string {
  if (!src) return false;
  // Le backend renvoie "https://img.com/img.png" par défaut : on l'ignore.
  if (src.includes("img.com/img.png")) return false;
  try {
    // https uniquement : évite les avertissements de contenu mixte en production.
    return new URL(src).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Image de recette. Les URLs sont fournies par les utilisateurs (hôtes arbitraires :
 * Shopify, Contentful, etc.). On utilise une balise <img> native plutôt que
 * l'optimiseur next/image : le navigateur charge l'image directement, donc AUCUN
 * fetch côté serveur Next → pas de vecteur SSRF / proxy ouvert, et toutes les
 * sources fonctionnent. En contrepartie on renonce à l'optimisation serveur
 * (impossible sans refaire transiter l'image par le serveur).
 */
export function RecipeImage({ src, alt, seed = "", priority, className }: Props) {
  const [failed, setFailed] = useState(false);
  const showFallback = !isUsable(src) || failed;

  if (showFallback) {
    const idx = (seed.charCodeAt(0) || 0) % FALLBACKS.length;
    return (
      <div
        className={`flex items-center justify-center ${className ?? ""}`}
        style={{ background: FALLBACKS[idx] }}
        aria-label={alt}
        role="img"
      >
        <span className="font-display text-5xl text-white/80">🍽</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className ?? ""}`}
    />
  );
}
