import { Router } from "express";
import { createDietController, getAllDietsController, deleteDietController } from "../controllers/diet.controller";
import { authMiddleware, adminMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", authMiddleware, adminMiddleware, createDietController);
router.get("/", getAllDietsController);
router.delete("/:id", authMiddleware, adminMiddleware, deleteDietController);

export default router;