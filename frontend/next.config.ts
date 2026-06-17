import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pas de config `images` : les images de recette (URLs utilisateurs, hôtes
  // arbitraires) sont rendues via une balise <img> native dans RecipeImage, donc
  // sans passer par l'optimiseur next/image. Cela évite tout fetch côté serveur
  // (pas de SSRF / proxy ouvert) tout en acceptant n'importe quelle source https.
  // Smaller, faster production bundles.
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  experimental: {
    optimizePackageImports: [],
  },
};

export default nextConfig;
