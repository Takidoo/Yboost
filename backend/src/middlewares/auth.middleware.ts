import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { AuthRequest } from "../interfaces/AuthRequest";
import { prisma } from "../lib/prisma";

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    try {
        const decoded = verifyToken(token) as { id: string, role: string };
        req.userId = decoded.id;
        req.role = decoded.role;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}

// Revérifie le rôle EN BASE (pas seulement dans le JWT) : un admin rétrogradé ou
// un utilisateur supprimé perd l'accès immédiatement, sans attendre l'expiration
// du token. Coût : une requête par appel admin (volume faible, action sensible).
const adminMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: { role: true },
        });
        if (!user || user.role !== "ADMIN") {
            return res.status(403).json({ error: "Forbidden" });
        }
        next();
    } catch {
        return res.status(500).json({ error: "Internal server error" });
    }
}

export { authMiddleware, adminMiddleware };