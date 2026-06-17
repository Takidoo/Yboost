import { Request, Response } from "express";
import { AuthRequest } from "../interfaces/AuthRequest";
import { likeRecipe, unlikeRecipe, getLikesByRecipe } from "../services/like.service";
import { LikeSchema } from "../validators/like.validator";
import { handleError } from "../utils/handleError";

const likeRecipeController = async (req: AuthRequest, res: Response) => {
    const { data, error } = LikeSchema.safeParse(req.body);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const like = await likeRecipe(req.userId as string, data);
        return res.status(201).json(like);
    } catch (error) {
        return handleError(res, error);
    }
};

const unlikeRecipeController = async (req: AuthRequest, res: Response) => {
    const { data, error } = LikeSchema.safeParse(req.body);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const like = await unlikeRecipe(req.userId as string, data);
        return res.status(200).json(like);
    } catch (error) {
        return handleError(res, error);
    }
};

const getLikesByRecipeController = async (req: Request, res: Response) => {
    const { recipeId } = req.params;
    try {
        const likes = await getLikesByRecipe(recipeId);
        return res.status(200).json(likes);
    } catch (error) {
        return handleError(res, error);
    }
};

export { likeRecipeController, unlikeRecipeController, getLikesByRecipeController };
