import { Router } from "express";
import { likeRecipeController, unlikeRecipeController, getLikesByRecipeController } from "../controllers/like.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", authMiddleware, likeRecipeController);
router.delete("/", authMiddleware, unlikeRecipeController);
router.get("/:recipeId", getLikesByRecipeController);

export default router;
