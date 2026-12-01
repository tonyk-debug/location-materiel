import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database.js";

// Valeurs autorisées pour l'état d'un matériel
export const ETATS = ["disponible", "en_maintenance", "hors_service"];

class Materiel extends Model {}

Materiel.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: "Le nom est obligatoire" },
        notEmpty: { msg: "Le nom est obligatoire" },
      },
    },
    description: {
      type: DataTypes.TEXT,
    },
    reference: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notNull: { msg: "La référence est obligatoire" },
        notEmpty: { msg: "La référence est obligatoire" },
      },
    },
    prixJour: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        notNull: { msg: "Le prix par jour est obligatoire" },
        isDecimal: { msg: "Le prix par jour doit être un nombre" },
        min: { args: [0], msg: "Le prix par jour doit être positif" },
      },
    },
    etat: {
      type: DataTypes.ENUM(...ETATS),
      allowNull: false,
      defaultValue: "disponible",
      validate: {
        isIn: { args: [ETATS], msg: "État invalide (disponible, en_maintenance ou hors_service)" },
      },
    },
  },
  { sequelize }
);

export default Materiel;