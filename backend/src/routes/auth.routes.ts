import { Router } from "express";
import rateLimit from "express-rate-limit";
import { registerController, loginController } from "../controllers/auth.controller";

const router = Router();

// Limite les tentatives sur les routes sensibles : 10 essais / 15 min / IP.
// Atténue le brute-force de mots de passe et l'énumération de comptes.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Trop de tentatives. Réessayez dans quelques minutes." },
});

router.post("/register", authLimiter, registerController);
router.post("/login", authLimiter, loginController);

export default router;
