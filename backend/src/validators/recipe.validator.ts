import { z } from "zod";

const RecipeSchema = z.object({
    name: z.string().min(3).max(120),
    dietId: z.number().int().positive(),
    description: z.string().max(2000).optional(),
    // Bornes anti-abus : nombre d'éléments et longueur de chaque élément.
    ingredients: z.array(z.string().min(1).max(200)).min(1).max(100),
    steps: z.array(z.string().min(1).max(2000)).min(1).max(100),
    // L'image doit être une URL https valide (limite la SSRF via next/image).
    image: z
        .string()
        .url()
        .max(2000)
        .refine((u) => u.startsWith("https://"), "L'image doit être une URL https")
        .optional(),
});

const GetAllRecipesSchema = z.object({
    limit: z.coerce.number().min(1).max(50).optional().default(20),
    offset: z.coerce.number().optional().default(0),
    // Recherche plein-texte sur le nom de la recette (insensible à la casse).
    search: z.string().trim().min(1).optional(),
    // Filtre par régime/catégorie.
    dietId: z.coerce.number().int().positive().optional(),
});


type RecipeType = z.infer<typeof RecipeSchema>;
type GetAllRecipesType = z.infer<typeof GetAllRecipesSchema>;

export { RecipeSchema, RecipeType, GetAllRecipesSchema, GetAllRecipesType };