import { Request, Response } from "express";
import { AuthRequest } from "../interfaces/AuthRequest";
import { me, updateName, getAllUsers, getUserById } from "../services/user.service";
import { UpdateNameSchema, GetAllUsersSchema, GetUserByIdSchema } from "../validators/user.validator";
import { handleError } from "../utils/handleError";

const meController = async (req: AuthRequest, res: Response) => {
    try {
        const user = await me(req.userId as string);
        return res.status(200).json(user);
    } catch (error) {
        return handleError(res, error);
    }
}

const updateNameController = async (req: AuthRequest, res: Response) => {
    const { name } = req.body;
    const { data, error } = UpdateNameSchema.safeParse({ name });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const user = await updateName(req.userId as string, data);
        return res.status(200).json(user);
    } catch (error) {
        return handleError(res, error);
    }
}

const getAllUsersController = async (req: Request, res: Response) => {
    const { limit, offset } = req.query;
    const { data, error } = GetAllUsersSchema.safeParse({ limit, offset });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const users = await getAllUsers(data);
        return res.status(200).json(users);
    } catch (error) {
        return handleError(res, error);
    }
}

const getUserByIdController = async (req: AuthRequest, res: Response) => {
    const { userId } = req.params;
    const { data, error } = GetUserByIdSchema.safeParse({ userId });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const user = await getUserById(data);
        return res.status(200).json(user);
    } catch (error) {
        return handleError(res, error);
    }
}

export { meController, updateNameController, getAllUsersController, getUserByIdController };