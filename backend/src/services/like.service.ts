import { prisma } from "../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import { AppError } from "../utils/appError";
import { LikeType } from "../validators/like.validator";

const likeRecipe = async (userId: string, data: LikeType) => {
    try {
        const like = await prisma.like.create({
            data: { userId, recipeId: data.recipeId },
        });
        return like;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            throw new AppError("Recipe already liked", 409);
        }
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            throw new AppError("Recipe not found", 404);
        }
        throw new AppError("Failed to like recipe", 500);
    }
};

const unlikeRecipe = async (userId: string, data: LikeType) => {
    try {
        const like = await prisma.like.delete({
            where: { userId_recipeId: { userId, recipeId: data.recipeId } },
        });
        return like;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("Like not found", 404);
        }
        throw new AppError("Failed to unlike recipe", 500);
    }
};

const getLikesByRecipe = async (recipeId: string) => {
    try {
        const likes = await prisma.like.findMany({
            where: { recipeId },
            select: {
                id: true,
                likedAt: true,
                User: { select: { id: true, name: true } },
            },
        });
        return likes;
    } catch {
        throw new AppError("Failed to get likes", 500);
    }
};

export { likeRecipe, unlikeRecipe, getLikesByRecipe };
