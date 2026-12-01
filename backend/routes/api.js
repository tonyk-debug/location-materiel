import express from "express";
import authRoutes from "./auth.js";
import userRoutes from "./users.js";

const router = express.Router();

router.get("/health", (req, res) => {
    res.json({status: "ok"});
});

router.use("/auth", authRoutes);

router.use("/users", userRoutes);

export default router;