import { Request, Response } from "express";
import { register, login } from "../services/auth.service";
import { loginSchema, registerSchema } from "../validators/auth.validator";
import { handleError } from "../utils/handleError";

const registerController = async (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    const { data , error } = registerSchema.safeParse({ name, email, password });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const { token } = await register(data);
        return res.status(201).json({ token });
    } catch (error) {
        return handleError(res, error);
    }
};

const loginController = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const { data, error } = loginSchema.safeParse({ email, password });
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    try {
        const { token } = await login(data);
        return res.status(200).json({ token });
    } catch (error) {
        return handleError(res, error);
    }
};

export { registerController, loginController };