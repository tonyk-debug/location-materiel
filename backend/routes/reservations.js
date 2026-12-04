import express from "express";
import { Materiel, Reservation, User } from "../models/index.js";
import { STATUTS } from "../models/reservation.js";
import authenticate from "../middlewares/authenticate.js";
import isUuid from "../utils/uuid.js";
import authorize from "../middlewares/authorize.js";
import { creerReservation, annulerReservation, changerStatut } from "../services/reservationService.js";

const router = express.Router();

router.use(authenticate);

router.param("id", (req, res, next, id) => {
  if (!isUuid(id)) {
    return res.status(404).json({ message: "Réservation introuvable" });
  }
  next();
});

// Ce qu'on joint à chaque réservation : le matériel pour tous, le client seulement pour l'admin
function inclusions(user) {
  const liste = [{ model: Materiel, attributes: ["id", "nom", "reference", "etat"] }];
  if (user.role === "admin") {
    liste.push({ model: User, attributes: ["id", "nom", "email"] });
  }
  return liste;
}

router.get("/", async (req, res) => {
  const where = {};

  if (req.user.role !== "admin") {
    where.UserId = req.user.id;
  }

  const { statut } = req.query;
  if (statut !== undefined && statut !== "") {
    if (!STATUTS.includes(statut)) {
      return res.status(400).json({ message: "Statut invalide" });
    }
    where.statut = statut;
  }

  const reservations = await Reservation.findAll({
    where,
    include: inclusions(req.user),
    order: [["dateDebut", "DESC"]],
  });
  res.json(reservations);
});


router.get("/:id", async (req, res) => {
  const reservation = await Reservation.findByPk(req.params.id, {
    include: inclusions(req.user),
  });

  if (!reservation || (req.user.role !== "admin" && reservation.UserId !== req.user.id)) {
    return res.status(404).json({ message: "Réservation introuvable" });
  }
  res.json(reservation);
});

//body: {materielId, dateDebut, dateFin}
router.post("/", async (req, res) => {
  const reservation = await creerReservation(req.user.id, req.body ?? {});
  res.status(201).json(reservation);
});

// PATCH /api/reservations/:id/annuler   
router.patch("/:id/annuler", async (req, res) => {
  const reservation = await annulerReservation(req.user.id, req.params.id);
  res.json(reservation);
});

// PATCH /api/reservations/:id/statut   body: {statut, dateRetour?, commentaireRetour?}   
router.patch("/:id/statut", authorize("admin"), async (req, res) => {
  const reservation = await changerStatut(req.params.id, req.body ?? {});
  res.json(reservation);
});

export default router;