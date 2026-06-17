import { prisma } from "../lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import { AppError } from "../utils/appError";
import { UpdateRoleType } from "../validators/admin.validator";

/* ------------------------------------------------------------------ *
 *  TABLEAU DE BORD
 * ------------------------------------------------------------------ */

const getStats = async () => {
    try {
        const [
            users,
            admins,
            recipes,
            comments,
            likes,
            diets,
            recentUsers,
            recentRecipes,
            topRecipes,
            grouped,
            allDiets,
        ] = await Promise.all([
            prisma.user.count(),
            prisma.user.count({ where: { role: "ADMIN" } }),
            prisma.recipe.count(),
            prisma.comment.count(),
            prisma.like.count(),
            prisma.diet.count(),
            prisma.user.findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                select: { id: true, name: true, email: true, role: true, createdAt: true },
            }),
            prisma.recipe.findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                select: { id: true, name: true, createdAt: true, User: { select: { name: true } } },
            }),
            // Recettes les plus aimées.
            prisma.recipe.findMany({
                take: 5,
                orderBy: { likes: { _count: "desc" } },
                select: {
                    id: true,
                    name: true,
                    _count: { select: { likes: true, comments: true } },
                },
            }),
            // Répartition des recettes par régime.
            prisma.recipe.groupBy({ by: ["dietId"], _count: { _all: true } }),
            prisma.diet.findMany(),
        ]);

        const dietName = new Map(allDiets.map((d) => [d.id, d.name]));
        const dietDistribution = grouped
            .map((g) => ({
                dietId: g.dietId,
                name: dietName.get(g.dietId) ?? "Inconnu",
                count: g._count._all,
            }))
            .sort((a, b) => b.count - a.count);

        return {
            totals: { users, admins, recipes, comments, likes, diets },
            recentUsers,
            recentRecipes,
            topRecipes,
            dietDistribution,
        };
    } catch {
        throw new AppError("Failed to compute stats", 500);
    }
};

/* ------------------------------------------------------------------ *
 *  MODÉRATION — RECETTES
 * ------------------------------------------------------------------ */

const listRecipes = async () => {
    try {
        return await prisma.recipe.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                image: true,
                dietId: true,
                createdAt: true,
                User: { select: { id: true, name: true, email: true } },
                _count: { select: { likes: true, comments: true } },
            },
        });
    } catch {
        throw new AppError("Failed to list recipes", 500);
    }
};

// Suppression administrateur : n'importe quelle recette, peu importe l'auteur.
// On purge d'abord likes & commentaires liés (contraintes de clés étrangères).
const adminDeleteRecipe = async (recipeId: string) => {
    try {
        await prisma.$transaction([
            prisma.like.deleteMany({ where: { recipeId } }),
            prisma.comment.deleteMany({ where: { recipeId } }),
            prisma.recipe.delete({ where: { id: recipeId } }),
        ]);
        return { id: recipeId };
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("Recipe not found", 404);
        }
        throw new AppError("Failed to delete recipe", 500);
    }
};

/* ------------------------------------------------------------------ *
 *  MODÉRATION — COMMENTAIRES
 * ------------------------------------------------------------------ */

const listComments = async () => {
    try {
        return await prisma.comment.findMany({
            orderBy: { postedAt: "desc" },
            select: {
                id: true,
                content: true,
                postedAt: true,
                User: { select: { id: true, name: true } },
                Recipe: { select: { id: true, name: true } },
            },
        });
    } catch {
        throw new AppError("Failed to list comments", 500);
    }
};

const adminDeleteComment = async (commentId: number) => {
    try {
        await prisma.comment.delete({ where: { id: commentId } });
        return { id: commentId };
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("Comment not found", 404);
        }
        throw new AppError("Failed to delete comment", 500);
    }
};

/* ------------------------------------------------------------------ *
 *  GESTION — UTILISATEURS
 * ------------------------------------------------------------------ */

const listUsers = async () => {
    try {
        return await prisma.user.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                _count: { select: { Recipe: true, Comment: true, Like: true } },
            },
        });
    } catch {
        throw new AppError("Failed to list users", 500);
    }
};

const updateRole = async (userId: string, data: UpdateRoleType) => {
    try {
        return await prisma.user.update({
            where: { id: userId },
            data: { role: data.role },
            select: { id: true, name: true, email: true, role: true },
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            throw new AppError("User not found", 404);
        }
        throw new AppError("Failed to update role", 500);
    }
};

// Suppression complète d'un utilisateur ET de tout son contenu, en cascade
// applicative (le schéma n'a pas de onDelete: Cascade). Transaction interactive
// ENTIÈREMENT atomique : la lecture des recettes et toutes les suppressions
// partagent la même transaction, ce qui élimine toute course (TOCTOU).
const deleteUser = async (userId: string) => {
    try {
        return await prisma.$transaction(async (tx) => {
            const exists = await tx.user.findUnique({
                where: { id: userId },
                select: { id: true },
            });
            if (!exists) throw new AppError("User not found", 404);

            const recipes = await tx.recipe.findMany({
                where: { UserId: userId },
                select: { id: true },
            });
            const recipeIds = recipes.map((r) => r.id);

            // Likes & commentaires émis PAR l'utilisateur.
            await tx.like.deleteMany({ where: { userId } });
            await tx.comment.deleteMany({ where: { userId } });
            // Likes & commentaires reçus SUR ses recettes (émis par d'autres).
            await tx.like.deleteMany({ where: { recipeId: { in: recipeIds } } });
            await tx.comment.deleteMany({ where: { recipeId: { in: recipeIds } } });
            // Ses recettes, puis le compte lui-même.
            await tx.recipe.deleteMany({ where: { UserId: userId } });
            await tx.user.delete({ where: { id: userId } });

            return { id: userId, deletedRecipes: recipeIds.length };
        });
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError("Failed to delete user", 500);
    }
};

export {
    getStats,
    listRecipes,
    adminDeleteRecipe,
    listComments,
    adminDeleteComment,
    listUsers,
    updateRole,
    deleteUser,
};
