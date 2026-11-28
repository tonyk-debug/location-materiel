import express from "express";
import authRoutes from "./auth.js";
import authenticate from "../middlewares/authenticate.js";
import authorize from "../middlewares/authorize.js";

const router = express.Router();

router.get("/health", (req, res) => {
    res.json({status: "ok"});
});

router.use("/auth", authRoutes);

router.get("/admin-test", authenticate, authorize("admin"), (req, res) => {
  res.json({ message: "Bienvenue admin " + req.user.nom });
});

export default router;