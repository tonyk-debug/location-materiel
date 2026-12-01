import express from "express";
import { Categorie, Materiel } from "../models/index.js";
import authenticate from "../middlewares/authenticate.js";
import authorize from "../middlewares/authorize.js";
import formatValidationErrors from "../utils/validationErrors.js";

const router = express.Router();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

router.param("id", (req, res, next, id) => {
  if (!UUID_REGEX.test(id)) {
    return res.status(404).json({ message: "Catégorie introuvable" });
  }
  next();
});

router.get("/", async (req, res) => {
  const categories = await Categorie.findAll({
    order: [["nom", "ASC"]],
  });
  res.json(categories);
});

// POST
router.post("/", authenticate, authorize("admin"), async (req, res) => {
  const { nom, description } = req.body ?? {};

  try {
    const categorie = await Categorie.create({
      nom: typeof nom === "string" ? nom.trim() : nom,
      description,
    });
    res.status(201).json(categorie);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json({
        message: error.errors[0].message,
        errors: formatValidationErrors(error),
      });
    }
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "Cette catégorie existe déjà" });
    }
    throw error;
  }
});

// PUT
router.put("/:id", authenticate, authorize("admin"), async (req, res) => {
  const categorie = await Categorie.findByPk(req.params.id);
  if (!categorie) {
    return res.status(404).json({ message: "Catégorie introuvable" });
  }

  const { nom, description } = req.body ?? {};

  try {
    await categorie.update({
      nom: typeof nom === "string" ? nom.trim() : (nom ?? null),
      description: description ?? null,
    });
    res.json(categorie);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(422).json({
        message: error.errors[0].message,
        errors: formatValidationErrors(error),
      });
    }
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "Cette catégorie existe déjà" });
    }
    throw error;
  }
});

// DELETE
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  const categorie = await Categorie.findByPk(req.params.id);
  if (!categorie) {
    return res.status(404).json({ message: "Catégorie introuvable" });
  }

  const nbMateriels = await Materiel.count({ where: { CategorieId: categorie.id } });
  if (nbMateriels > 0) {
    return res.status(409).json({
      message: `Impossible de supprimer : ${nbMateriels} matériel(s) dans cette catégorie`,
    });
  }

  await categorie.destroy();
  res.sendStatus(204);
});

export default router;