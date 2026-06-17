import { Router } from "express";
import { createRecipeController, updateRecipeController, deleteRecipeController, getAllRecipesController, getRecipeByIdController } from "../controllers/recipe.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", authMiddleware, createRecipeController);
router.put("/:id", authMiddleware, updateRecipeController);
router.delete("/:id", authMiddleware, deleteRecipeController);
router.get("/", getAllRecipesController);
router.get("/:id", getRecipeByIdController);

export default router;