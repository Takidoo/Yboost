import { Router } from "express";
import { authMiddleware, adminMiddleware } from "../middlewares/auth.middleware";
import {
    getStatsController,
    listRecipesController,
    deleteRecipeController,
    listCommentsController,
    deleteCommentController,
    listUsersController,
    updateRoleController,
    deleteUserController,
} from "../controllers/admin.controller";

const router = Router();

// Toutes les routes admin exigent un token valide ET le rôle ADMIN.
router.use(authMiddleware, adminMiddleware);

// Tableau de bord
router.get("/stats", getStatsController);

// Modération des recettes
router.get("/recipes", listRecipesController);
router.delete("/recipes/:id", deleteRecipeController);

// Modération des commentaires
router.get("/comments", listCommentsController);
router.delete("/comments/:id", deleteCommentController);

// Gestion des utilisateurs
router.get("/users", listUsersController);
router.patch("/users/:id/role", updateRoleController);
router.delete("/users/:id", deleteUserController);

export default router;
