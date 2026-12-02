import express from "express";
import { Op } from "sequelize";
import { Categorie, Materiel } from "../models/index.js";
import isUuid from "../utils/uuid.js";

const router = express.Router();
const TRIS = ["nom", "reference", "prixJour", "etat", "createdAt"];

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

export default router;