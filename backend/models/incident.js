import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database.js";

export const GRAVITES = ["mineure", "majeure"];
export const STATUTS_INCIDENT = ["ouvert", "en_cours", "resolu"];

class Incident extends Model {}

Incident.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: "La description est obligatoire" },
        notEmpty: { msg: "La description est obligatoire" },
        len: { args: [0, 2000], msg: "La description doit faire 2000 caractères maximum" },
      },
    },
    gravite: {
      type: DataTypes.ENUM(...GRAVITES),
      allowNull: false,
      validate: {
        notNull: { msg: "La gravité est obligatoire" },
        isIn: { args: [GRAVITES], msg: "Gravité invalide (mineure ou majeure)" },
      },
    },
    statut: {
      type: DataTypes.ENUM(...STATUTS_INCIDENT),
      allowNull: false,
      defaultValue: "ouvert",
      validate: {
        isIn: { args: [STATUTS_INCIDENT], msg: "Statut invalide (ouvert, en_cours ou resolu)" },
      },
    },
  },
  { sequelize }
);

export default Incident;