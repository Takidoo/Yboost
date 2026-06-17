import { Router } from "express";
import { meController, updateNameController, getAllUsersController, getUserByIdController } from "../controllers/user.controller";
import { authMiddleware, adminMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.get("/me", authMiddleware, meController);
router.put("/me", authMiddleware, updateNameController);
router.get("/", authMiddleware, adminMiddleware, getAllUsersController);
router.get("/:userId", authMiddleware, getUserByIdController);

export default router;