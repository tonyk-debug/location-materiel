import express from "express";
import { Op } from "sequelize";
import { Categorie, Materiel, Reservation } from "../models/index.js";
import authenticate from "../middlewares/authenticate.js";
import authorize from "../middlewares/authorize.js";
import formatValidationErrors from "../utils/validationErrors.js";
import isUuid from "../utils/uuid.js";
import { validerPeriode, trouverChevauchements } from "../services/reservationService.js";


const router = express.Router();
const TRIS = ["nom", "reference", "prixJour", "etat", "createdAt"];

function champsMateriel(body) {
  const { nom, description, reference, prixJour, etat, categorieId } = body ?? {};
  return {
    nom: typeof nom === "string" ? nom.trim() : (nom ?? null),
    description: description ?? null,
    reference: typeof reference === "string" ? reference.trim() : (reference ?? null),
    prixJour: prixJour ?? null,
    etat: etat ?? null,
    CategorieId: categorieId,
  };
}

async function verifierCategorie(categorieId) {
  if (categorieId === undefined || categorieId === null || categorieId === "") {
    return "La catégorie est obligatoire";
  }
  if (!isUuid(categorieId) || !(await Categorie.findByPk(categorieId))) {
    return "Catégorie introuvable";
  }
  return null;
}

function gererErreur(error, res) {
  if (error.name === "SequelizeValidationError") {
    return res.status(422).json({
      message: error.errors[0].message,
      errors: formatValidationErrors(error),
    });
  }
  if (error.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({ message: "Cette référence existe déjà" });
  }
  throw error;
}

router.param("id", (req, res, next, id) => {
  if (!isUuid(id)) {
    return res.status(404).json({ message: "Matériel introuvable" });
  }
  next();
});

router.get("/", async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  const where = {};
  const { search, categorie } = req.query;

  if (typeof search === "string" && search.trim() !== "") {
    where.nom = { [Op.iLike]: `%${search.trim()}%` };
  }

  if (categorie !== undefined && categorie !== "") {
    if (!isUuid(categorie)) {
      return res.status(400).json({ message: "Catégorie invalide" });
    }
    where.CategorieId = categorie;
  }
  const sort = typeof req.query.sort === "string" ? req.query.sort : "nom";
  const desc = sort.startsWith("-");
  const colonne = TRIS.includes(desc ? sort.slice(1) : sort) ? (desc ? sort.slice(1) : sort) : "nom";
  const { rows, count } = await Materiel.findAndCountAll({
    where,
    include: [{ model: Categorie, attributes: ["id", "nom"] }],
    order: [[colonne, desc ? "DESC" : "ASC"], ["id", "ASC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  res.json({
    data: rows,
    total: count,
    page,
    totalPages: Math.ceil(count / limit),
  });
});

router.get("/:id", async (req, res) => {
  const materiel = await Materiel.findByPk(req.params.id, {
    include: [{ model: Categorie, attributes: ["id", "nom"] }],
  });
  if (!materiel) {
    return res.status(404).json({ message: "Matériel introuvable" });
  }
  res.json(materiel);
});

router.get("/:id/disponibilite", async (req, res) => {
  const { debut, fin } = req.query;

  const erreurPeriode = validerPeriode(debut, fin);
  if (erreurPeriode) {
    return res.status(400).json({ message: erreurPeriode });
  }

  const materiel = await Materiel.findByPk(req.params.id);
  if (!materiel) {
    return res.status(404).json({ message: "Matériel introuvable" });
  }

  const conflits = await trouverChevauchements(materiel.id, debut, fin);

  res.json({
    disponible: materiel.etat === "disponible" && conflits.length === 0,
    etat: materiel.etat,
    periodesOccupees: conflits.map((r) => ({ debut: r.dateDebut, fin: r.dateFin })),
  });
});

router.post("/", authenticate, authorize("admin"), async (req, res) => {
  const champs = champsMateriel(req.body);
  if (champs.etat === null) champs.etat = "disponible";

  const erreurCategorie = await verifierCategorie(champs.CategorieId);
  if (erreurCategorie) {
    return res.status(422).json({
      message: erreurCategorie,
      errors: { categorieId: [erreurCategorie] },
    });
  }

  try {
    const materiel = await Materiel.create(champs);
    res.status(201).json(materiel);
  } catch (error) {
    return gererErreur(error, res);
  }
});

router.put("/:id", authenticate, authorize("admin"), async (req, res) => {
  const materiel = await Materiel.findByPk(req.params.id);
  if (!materiel) {
    return res.status(404).json({ message: "Matériel introuvable" });
  }

  const champs = champsMateriel(req.body);

  const erreurCategorie = await verifierCategorie(champs.CategorieId);
  if (erreurCategorie) {
    return res.status(422).json({
      message: erreurCategorie,
      errors: { categorieId: [erreurCategorie] },
    });
  }

  try {
    await materiel.update(champs);
    res.json(materiel);
  } catch (error) {
    return gererErreur(error, res);
  }
});

router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  const materiel = await Materiel.findByPk(req.params.id);
  if (!materiel) {
    return res.status(404).json({ message: "Matériel introuvable" });
  }
  
  const nbReservations = await Reservation.count({ where: { MaterielId: materiel.id } });
  if (nbReservations > 0) {
    return res.status(409).json({
      message: "Ce matériel a déjà été réservé, impossible de le supprimer. Passez-le plutôt en hors service.",
    });
  }

  await materiel.destroy();
  res.sendStatus(204);
});

export default router;