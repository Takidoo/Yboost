import type { Metadata } from "next";
import { getDiets } from "@/lib/api";
import { RecipeForm } from "@/components/recipe/RecipeForm";

export const metadata: Metadata = { title: "Publier une recette" };

// Les régimes sont chargés sur le serveur puis passés au formulaire client.
export default async function NewRecipePage() {
  const diets = await getDiets().catch(() => []);
  return <RecipeForm diets={diets} />;
}
