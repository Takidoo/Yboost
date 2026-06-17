import { Request, Response } from "express";
import { AuthRequest } from "../interfaces/AuthRequest";
import { createRecipe, updateRecipe, deleteRecipe, getAllRecipes, getRecipeById } from "../services/recipe.service";
import { RecipeType, RecipeSchema, GetAllRecipesSchema } from "../validators/recipe.validator";
import { handleError } from "../utils/handleError";

const createRecipeController = async (req: AuthRequest, res: Response) => {
    const { name, dietId, description, ingredients, steps, image } = req.body;
    const { data, error } = RecipeSchema.safeParse({ name, dietId, description, ingredients, steps, image });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const recipe = await createRecipe(data, req.userId as string);
        return res.status(201).json(recipe);
    } catch (error) {
        return handleError(res, error);
    }
}

const updateRecipeController = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { name, dietId, description, ingredients, steps, image } = req.body;
    const { data, error } = RecipeSchema.safeParse({ name, dietId, description, ingredients, steps, image });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const recipe = await updateRecipe(id as string, req.userId as string, data as RecipeType);
        return res.status(200).json(recipe);
    } catch (error) {
        return handleError(res, error);
    }
}

const deleteRecipeController = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        const recipe = await deleteRecipe(id as string, req.userId as string);
        return res.status(200).json(recipe);
    } catch (error) {
        return handleError(res, error);
    }
}

const getAllRecipesController = async (req: Request, res: Response) => {
    const { limit, offset, search, dietId } = req.query;
    const { data, error } = GetAllRecipesSchema.safeParse({ limit, offset, search, dietId });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const recipes = await getAllRecipes(data);
        return res.status(200).json(recipes);
    } catch (error) {
        return handleError(res, error);
    }
}

const getRecipeByIdController = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const recipe = await getRecipeById(id as string);
        if (!recipe) {
            return res.status(404).json({ error: "Recipe not found" });
        }
        return res.status(200).json(recipe);
    } catch (error) {
        return handleError(res, error);
    }
}

export { createRecipeController, updateRecipeController, deleteRecipeController, getAllRecipesController, getRecipeByIdController };