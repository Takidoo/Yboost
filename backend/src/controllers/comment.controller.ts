import { Request, Response } from "express";
import { AuthRequest } from "../interfaces/AuthRequest";
import { createComment, deleteComment, getCommentsByRecipe } from "../services/comment.service";
import { CreateCommentSchema, DeleteCommentSchema } from "../validators/comment.validator";
import { handleError } from "../utils/handleError";

const createCommentController = async (req: AuthRequest, res: Response) => {
    const { data, error } = CreateCommentSchema.safeParse(req.body);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const comment = await createComment(req.userId as string, data);
        return res.status(201).json(comment);
    } catch (error) {
        return handleError(res, error);
    }
};

const deleteCommentController = async (req: AuthRequest, res: Response) => {
    const { commentId } = req.params;
    const { data, error } = DeleteCommentSchema.safeParse({ commentId });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const comment = await deleteComment(req.userId as string, data);
        return res.status(200).json(comment);
    } catch (error) {
        return handleError(res, error);
    }
};

const getCommentsByRecipeController = async (req: Request, res: Response) => {
    const { recipeId } = req.params;
    try {
        const comments = await getCommentsByRecipe(recipeId);
        return res.status(200).json(comments);
    } catch (error) {
        return handleError(res, error);
    }
};

export { createCommentController, deleteCommentController, getCommentsByRecipeController };
