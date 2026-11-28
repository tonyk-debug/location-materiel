import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database.js";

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
    },
    description: {
      type: DataTypes.TEXT,
    },
    prixJour: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    disponible: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  { sequelize }
);

export default Materiel;