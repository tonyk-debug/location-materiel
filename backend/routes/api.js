import express from "express";
import authRoutes from "./auth.js";
import userRoutes from "./users.js";
import categorieRoutes from "./categories.js";

const router = express.Router();

router.get("/health", (req, res) => {
    res.json({status: "ok"});
});

router.use("/auth", authRoutes);

router.use("/users", userRoutes);

router.use("/categories", categorieRoutes);

export default router;