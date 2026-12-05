import express from "express";
import { User, Reservation } from "../models/index.js";
import authenticate from "../middlewares/authenticate.js";
import authorize from "../middlewares/authorize.js";
import isUuid from "../utils/uuid.js";

const router = express.Router();

router.use(authenticate, authorize("admin"));

router.param("id", (req, res, next, id) => {
  if (!isUuid(id)) {
    return res.status(404).json({ message: "Utilisateur introuvable" });
  }
  next();
});

router.get("/", async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);

  const { rows, count } = await User.findAndCountAll({
    order: [["nom", "ASC"]],
    limit,
    offset: (page - 1) * limit,
  });

  res.json({
    data: rows,
    total: count,
    page,
    totalPages: Math.ceil(count / limit),
  });
});

router.patch("/:id/role", async (req, res) => {
  const { role } = req.body;

  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ message: "Le rôle doit être user ou admin" });
  }
  if (req.params.id === req.user.id) {
    return res.status(403).json({ message: "Vous ne pouvez pas modifier votre propre rôle" });
  }

  const user = await User.findByPk(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "Utilisateur introuvable" });
  }

  user.role = role;
  await user.save();
  res.json(user);
});

router.delete("/:id", async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(403).json({ message: "Vous ne pouvez pas supprimer votre propre compte" });
  }

  const user = await User.findByPk(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "Utilisateur introuvable" });
  }

  const enCours = await Reservation.count({
      where: { UserId: user.id, statut: ["en_attente", "validee", "en_cours"] },
  });
  if (enCours > 0) {
    return res.status(409).json({
      message: "Cet utilisateur a des réservations en cours, impossible de le supprimer",
    });
  }

  await user.destroy();
  res.status(204).end();
});

export default router;