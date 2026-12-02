import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database.js";

class Categorie extends Model {}

Categorie.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notNull: { msg: "Le nom est obligatoire" },
        notEmpty: { msg: "Le nom est obligatoire" },
        len: { args: [0, 255], msg: "Le nom doit faire 255 caractères maximum" },
      },
    },
    description: {
      type: DataTypes.TEXT,
    },
  },
  { sequelize }
);

export default Categorie;