import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

export default async function authenticate(req, res, next) {
  const { authorization } = req.headers;

  //no header 
  if (!authorization) {
    return res.status(401).json({ message: "Token manquant" });
  }

  // header = "Bearer <token>"
  const [type, token] = authorization.split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token invalide" });
  }

  try {
    // check la signature et l'expiration
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(payload.sub);
    if (!user) {
      return res.status(401).json({ message: "Utilisateur introuvable" });
    }

    // put in req for next
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalide ou expiré" });
  }
}