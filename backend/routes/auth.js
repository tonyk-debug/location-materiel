import express from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import authenticate from "../middlewares/authenticate.js";

const router = express.Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { nom, email, password } = req.body;

  // champs obligatoires
  if (!nom || !email || !password) {
    return res.status(400).json({ message: "Nom, email et mot de passe sont obligatoires" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Le mot de passe doit faire au moins 6 caractères" });
  }

  // si email existe deja
  const existe = await User.findOne({ where: { email } });
  if (existe) {
    return res.status(409).json({ message: "Cet email est déjà utilisé" });
  }

  // creation avec role = user
  try {
    const user = await User.create({ nom, email, password, role: "user" });

    const userJson = user.toJSON();
    delete userJson.password;
    res.status(201).json(userJson);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({ message: "Email invalide" });
    }
    throw error;
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe sont obligatoires" });
  }

  // On cherche user avec son password
  const user = await User.scope("withPassword").findOne({ where: { email } });

  // 2. Même message que l'email ou le mot de passe soit faux
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ message: "Email ou mot de passe incorrect" });
  }

  // create token
  const token = jwt.sign(
    { role: user.role },
    process.env.JWT_SECRET,
    { subject: user.id, expiresIn: "1h" }
  );

  const userJson = user.toJSON();
  delete userJson.password;
  res.json({ token, user: userJson });
});

// GET /api/auth/me
router.get("/me", authenticate, (req, res) => {
  res.json(req.user);
});

export default router;