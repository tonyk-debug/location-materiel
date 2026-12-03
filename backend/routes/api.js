import express from "express";
import authRoutes from "./auth.js";
import userRoutes from "./users.js";
import categorieRoutes from "./categories.js";
import materielRoutes from "./materiels.js";
import incidentRoutes from "./incidents.js";
import reservationRoutes from "./reservations.js";

const router = express.Router();

router.get("/health", (req, res) => {
    res.json({status: "ok"});
});

router.use("/auth", authRoutes);

router.use("/users", userRoutes);

router.use("/categories", categorieRoutes);

router.use("/materiels", materielRoutes);

router.use("/incidents", incidentRoutes);

router.use("/reservations", reservationRoutes);

export default router;