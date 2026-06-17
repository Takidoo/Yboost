import express from "express";
import authRoutes from "./routes/auth.routes";
import recipeRoutes from "./routes/recipe.routes";
import dietRoutes from "./routes/diet.routes";
import userRoutes from "./routes/user.routes";
import likeRoutes from "./routes/like.routes";
import commentRoutes from "./routes/comment.routes";
import adminRoutes from "./routes/admin.routes";

const app = express();

// CORS minimal : autorise le frontend Next.js (http://localhost:3001) à appeler
// l'API depuis le navigateur (login, like, commentaires, création de recette).
const ALLOWED_ORIGIN = process.env.FRONTEND_ORIGIN ?? "http://localhost:3001";
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
    res.header("Vary", "Origin"); // réponses correctes derrière un cache/CDN
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

// Limite explicite de la taille du corps (anti-DoS / payloads géants).
app.use(express.json({ limit: "100kb" }));
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/diets", dietRoutes);
app.use("/api/users", userRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/admin", adminRoutes);

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});