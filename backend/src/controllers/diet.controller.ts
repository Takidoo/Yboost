import { Request, Response } from "express";
import { createDiet, getAllDiets, deleteDiet } from "../services/diet.service";
import { DietSchema, DietIdSchema } from "../validators/diet.validator";
import { handleError } from "../utils/handleError";
import { AuthRequest } from "../interfaces/AuthRequest";


const createDietController = async (req: AuthRequest, res: Response) => {
    const { name } = req.body;
    const { data, error } = DietSchema.safeParse({ name });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const diet = await createDiet(data);
        return res.status(201).json(diet);
    } catch (error) {
        return handleError(res, error);
    }
}

const getAllDietsController = async (req: Request, res: Response) => {
    try {
        const diets = await getAllDiets();
        return res.status(200).json(diets);
    } catch (error) {
        return handleError(res, error);
    }
}

const deleteDietController = async (req: AuthRequest, res: Response) => {
    const { data, error } = DietIdSchema.safeParse(req.params);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const diet = await deleteDiet(data.id);
        return res.status(200).json(diet);
    } catch (error) {
        return handleError(res, error);
    }
}

export { createDietController, getAllDietsController, deleteDietController };