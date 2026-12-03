import express from "express";
import sequelize from "../config/database.js";
import { Incident, Materiel, Reservation, User } from "../models/index.js";
import { STATUTS_INCIDENT } from "../models/incident.js";
import authenticate from "../middlewares/authenticate.js";
import authorize from "../middlewares/authorize.js";
import formatValidationErrors from "../utils/validationErrors.js";
import isUuid from "../utils/uuid.js";

const router = express.Router();

router.use(authenticate);

const RESERVATIONS_OK = ["validee", "en_cours", "rendue"];


router.param("id", (req, res, next, id) => {
  if (!isUuid(id)) {
    return res.status(404).json({ message: "Incident introuvable" });
  }
  next();
});

router.get("/", async (req, res) => {
  const where = {};

  if (req.user.role !== "admin") {
    where.UserId = req.user.id;
  }

  const { statut } = req.query;
  if (statut !== undefined && statut !== "") {
    if (!STATUTS_INCIDENT.includes(statut)) {
      return res.status(400).json({ message: "Statut invalide" });
    }
    where.statut = statut;
  }

  const incidents = await Incident.findAll({
    where,
    include: [
      { model: Materiel, attributes: ["id", "nom", "reference", "etat"] },
      { model: User, attributes: ["id", "nom", "email"] },
    ],
    order: [["createdAt", "DESC"]],
  });
  res.json(incidents);
});

router.post("/", authorize("user"), async (req, res) => {
  const { materielId, reservationId, description, gravite } = req.body ?? {};

  if (materielId === undefined || materielId === null || materielId === "") {
    return res.status(422).json({
      message: "Le matériel est obligatoire",
      errors: { materielId: ["Le matériel est obligatoire"] },
    });
  }
  if (!isUuid(materielId) || !(await Materiel.findByPk(materielId))) {
    return res.status(422).json({
      message: "Matériel introuvable",
      errors: { materielId: ["Matériel introuvable"] },
    });
  }

  const where = { UserId: req.user.id, MaterielId: materielId, statut: RESERVATIONS_OK };
  const avecReservation = reservationId !== undefined && reservationId !== null && reservationId !== "";

  if (avecReservation) {
    if (!isUuid(reservationId)) {
      return res.status(422).json({
        message: "Réservation invalide",
        errors: { reservationId: ["Réservation invalide"] },
      });
    }
    where.id = reservationId;
  }

  const reservation = await Reservation.findOne({ where });
  if (!reservation) {
    if (avecReservation) {
      return res.status(422).json({
        message: "Réservation invalide",
        errors: { reservationId: ["Réservation invalide"] },
      });
    }
    return res.status(403).json({
      message: "Vous pouvez signaler un incident seulement sur un matériel que vous avez réservé",
    });
  }

  try {
    const incident = await Incident.create({
      description: typeof description === "string" ? description.trim() : (description ?? null),
      gravite: gravite ?? null,
      statut: "ouvert",
      UserId: req.user.id,
      MaterielId: materielId,
      ReservationId: avecReservation ? reservation.id : null,
    });
    res.status(201).json(incident);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json({
        message: error.errors[0].message,
        errors: formatValidationErrors(error),
      });
    }
    throw error;
  }
});

router.patch("/:id", authorize("admin"), async (req, res) => {
  const { statut, maintenance } = req.body ?? {};

  if (statut === undefined && maintenance === undefined) {
    return res.status(422).json({ message: "Rien à modifier (statut ou maintenance)" });
  }
  if (statut !== undefined && !STATUTS_INCIDENT.includes(statut)) {
    return res.status(422).json({
      message: "Statut invalide (ouvert, en_cours ou resolu)",
      errors: { statut: ["Statut invalide (ouvert, en_cours ou resolu)"] },
    });
  }
  if (maintenance !== undefined && typeof maintenance !== "boolean") {
    return res.status(422).json({
      message: "maintenance doit valoir true ou false",
      errors: { maintenance: ["maintenance doit valoir true ou false"] },
    });
  }

  const trouve = await sequelize.transaction(async (t) => {
    const incident = await Incident.findByPk(req.params.id, { transaction: t });
    if (!incident) return false;

    const materiel = await Materiel.findByPk(incident.MaterielId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (statut !== undefined) {
      incident.statut = statut;
      await incident.save({ transaction: t });
    }

    if (maintenance === true && materiel.etat === "disponible") {
      materiel.etat = "en_maintenance";
    }

    if (incident.statut === "resolu" && materiel.etat === "en_maintenance") {
      const encoreOuverts = await Incident.count({
        where: { MaterielId: materiel.id, statut: ["ouvert", "en_cours"] },
        transaction: t,
      });
      if (encoreOuverts === 0) {
        materiel.etat = "disponible";
      }
    }

    await materiel.save({ transaction: t });
    return true;
  });

  if (!trouve) {
    return res.status(404).json({ message: "Incident introuvable" });
  }

  const incident = await Incident.findByPk(req.params.id, {
    include: [
      { model: Materiel, attributes: ["id", "nom", "reference", "etat"] },
      { model: User, attributes: ["id", "nom", "email"] },
    ],
  });
  res.json(incident);
});

export default router;