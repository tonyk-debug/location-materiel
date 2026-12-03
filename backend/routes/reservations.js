import express from "express";
import authenticate from "../middlewares/authenticate.js";
import { creerReservation } from "../services/reservationService.js";

const router = express.Router();

router.use(authenticate);

// POST /api/reservations   body: {materielId, dateDebut, dateFin}
router.post("/", async (req, res) => {
  const reservation = await creerReservation(req.user.id, req.body ?? {});
  res.status(201).json(reservation);
});

export default router;