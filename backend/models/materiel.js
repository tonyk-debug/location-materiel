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
        len: { args: [0, 255], msg: "Le nom doit faire 255 caractères maximum" },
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
        len: { args: [0, 255], msg: "La référence doit faire 255 caractères maximum" },      },
    },
    prixJour: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        notNull: { msg: "Le prix par jour est obligatoire" },
        isDecimal: { msg: "Le prix par jour doit être un nombre" },
        min: { args: [0], msg: "Le prix par jour doit être positif" },
        max: { args: [99999999.99], msg: "Le prix par jour est trop élevé" },
      },
    },
    etat: {
      type: DataTypes.ENUM(...ETATS),
      allowNull: false,
      defaultValue: "disponible",
      validate: {
        notNull: { msg: "L'état est obligatoire" },
        isIn: { args: [ETATS], msg: "État invalide (disponible, en_maintenance ou hors_service)" },
      },
    },
  },
  { sequelize }
);

export default Materiel;