import { Router } from "express";
import { createCommentController, deleteCommentController, getCommentsByRecipeController } from "../controllers/comment.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", authMiddleware, createCommentController);
router.delete("/:commentId", authMiddleware, deleteCommentController);
router.get("/:recipeId", getCommentsByRecipeController);

export default router;
