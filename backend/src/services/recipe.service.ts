import { RecipeType } from "../validators/recipe.validator";
import { prisma } from "../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import { AppError } from "../utils/appError";
import { GetAllRecipesType } from "../validators/recipe.validator";

const createRecipe = async (data: RecipeType, userId: string) => {
    try {
        const recipe = await prisma.recipe.create({
            data: { name: data.name, dietId: data.dietId, description: data.description, ingredients: data.ingredients, steps: data.steps, image: data.image, UserId: userId },
        });
        return recipe;
    } catch {
        throw new AppError("Failed to create recipe", 500);
    }
}

const updateRecipe = async (id: string, userId: string, data: RecipeType) => {
    try {
        const recipe = await prisma.recipe.update({
            where: { id, UserId: userId },
            data: { name: data.name, dietId: data.dietId, description: data.description, ingredients: data.ingredients, steps: data.steps, image: data.image },
        });
        return recipe;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("Recipe not found", 404);
        }
        throw new AppError("Failed to update recipe", 500);
    }
}

const deleteRecipe = async (id: string, userId: string) => {
    try {
        const recipe = await prisma.recipe.delete({
            where: { id, UserId: userId },
        });
        return recipe;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("Recipe not found", 404);
        }
        throw new AppError("Failed to delete recipe", 500);
    }
}

const getAllRecipes = async (data: GetAllRecipesType) => {
    try {
        const recipes = await prisma.recipe.findMany({
            skip: data.offset,
            take: data.limit,
            where: {
                ...(data.search
                    ? { name: { contains: data.search, mode: "insensitive" } }
                    : {}),
                ...(data.dietId ? { dietId: data.dietId } : {}),
            },
            orderBy: { createdAt: "desc" },
        });
        return recipes;
    } catch (error) {
        throw new AppError("Failed to get all recipes", 500);
    }
}

const getRecipeById = async (id: string) => {
    try {
        const recipe = await prisma.recipe.findUnique({
            where: { id },
        });
        return recipe;
    } catch {
        throw new AppError("Failed to get recipe by id", 500);
    }
}

export { createRecipe, updateRecipe, deleteRecipe, getAllRecipes, getRecipeById };