import { prisma } from "../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import { AppError } from "../utils/appError";
import { CreateCommentType, DeleteCommentType } from "../validators/comment.validator";

const createComment = async (userId: string, data: CreateCommentType) => {
    try {
        const comment = await prisma.comment.create({
            data: { userId, recipeId: data.recipeId, content: data.content },
        });
        return comment;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            throw new AppError("Recipe not found", 404);
        }
        throw new AppError("Failed to create comment", 500);
    }
};

const deleteComment = async (userId: string, data: DeleteCommentType) => {
    try {
        const comment = await prisma.comment.delete({
            where: { id: data.commentId, userId },
        });
        return comment;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("Comment not found", 404);
        }
        throw new AppError("Failed to delete comment", 500);
    }
};

const getCommentsByRecipe = async (recipeId: string) => {
    try {
        const comments = await prisma.comment.findMany({
            where: { recipeId },
            select: {
                id: true,
                content: true,
                postedAt: true,
                User: { select: { id: true, name: true } },
            },
            orderBy: { postedAt: "desc" },
        });
        return comments;
    } catch {
        throw new AppError("Failed to get comments", 500);
    }
};

export { createComment, deleteComment, getCommentsByRecipe };
