import { Response } from "express";
import { AuthRequest } from "../interfaces/AuthRequest";
import {
    getStats,
    listRecipes,
    adminDeleteRecipe,
    listComments,
    adminDeleteComment,
    listUsers,
    updateRole,
    deleteUser,
} from "../services/admin.service";
import {
    UpdateRoleSchema,
    UuidParamSchema,
    NumericIdParamSchema,
} from "../validators/admin.validator";
import { handleError as handle } from "../utils/handleError";

/* ----------------------------- Dashboard ----------------------------- */
const getStatsController = async (_req: AuthRequest, res: Response) => {
    try {
        return res.status(200).json(await getStats());
    } catch (error) {
        return handle(res, error);
    }
};

/* ----------------------------- Recettes ------------------------------ */
const listRecipesController = async (_req: AuthRequest, res: Response) => {
    try {
        return res.status(200).json(await listRecipes());
    } catch (error) {
        return handle(res, error);
    }
};

const deleteRecipeController = async (req: AuthRequest, res: Response) => {
    const { data, error } = UuidParamSchema.safeParse(req.params);
    if (error) return res.status(400).json({ error: error.message });
    try {
        return res.status(200).json(await adminDeleteRecipe(data.id));
    } catch (err) {
        return handle(res, err);
    }
};

/* --------------------------- Commentaires ---------------------------- */
const listCommentsController = async (_req: AuthRequest, res: Response) => {
    try {
        return res.status(200).json(await listComments());
    } catch (error) {
        return handle(res, error);
    }
};

const deleteCommentController = async (req: AuthRequest, res: Response) => {
    const { data, error } = NumericIdParamSchema.safeParse(req.params);
    if (error) return res.status(400).json({ error: error.message });
    try {
        return res.status(200).json(await adminDeleteComment(data.id));
    } catch (err) {
        return handle(res, err);
    }
};

/* ---------------------------- Utilisateurs --------------------------- */
const listUsersController = async (_req: AuthRequest, res: Response) => {
    try {
        return res.status(200).json(await listUsers());
    } catch (error) {
        return handle(res, error);
    }
};

const updateRoleController = async (req: AuthRequest, res: Response) => {
    const params = UuidParamSchema.safeParse(req.params);
    if (params.error) return res.status(400).json({ error: params.error.message });
    const body = UpdateRoleSchema.safeParse(req.body);
    if (body.error) return res.status(400).json({ error: body.error.message });

    // Garde-fou : un admin ne peut pas se retirer lui-même ses propres droits
    // (évite de se verrouiller hors de l'administration).
    if (params.data.id === req.userId && body.data.role !== "ADMIN") {
        return res.status(400).json({ error: "Vous ne pouvez pas vous rétrograder vous-même." });
    }

    try {
        return res.status(200).json(await updateRole(params.data.id, body.data));
    } catch (err) {
        return handle(res, err);
    }
};

const deleteUserController = async (req: AuthRequest, res: Response) => {
    const { data, error } = UuidParamSchema.safeParse(req.params);
    if (error) return res.status(400).json({ error: error.message });

    // Garde-fou : un admin ne peut pas supprimer son propre compte ici.
    if (data.id === req.userId) {
        return res.status(400).json({ error: "Vous ne pouvez pas supprimer votre propre compte." });
    }

    try {
        return res.status(200).json(await deleteUser(data.id));
    } catch (err) {
        return handle(res, err);
    }
};

export {
    getStatsController,
    listRecipesController,
    deleteRecipeController,
    listCommentsController,
    deleteCommentController,
    listUsersController,
    updateRoleController,
    deleteUserController,
};
