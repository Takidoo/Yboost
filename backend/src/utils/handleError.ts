import { Response } from "express";
import { AppError } from "./appError";

// Gestion d'erreur uniforme des contrôleurs : une AppError porte son propre code
// HTTP ; tout le reste devient un 500 générique (aucune fuite de stack trace).
export const handleError = (res: Response, error: unknown) => {
    if (error instanceof AppError) {
        return res.status(error.code).json({ error: error.message });
    }
    return res.status(500).json({ error: "Internal server error" });
};
