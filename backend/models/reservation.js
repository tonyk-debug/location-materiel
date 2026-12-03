import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database.js";

export const STATUTS = ["en_attente", "validee", "refusee", "en_cours", "rendue", "annulee"];

class Reservation extends Model {}

Reservation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    dateDebut: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        notNull: { msg: "La date de début est obligatoire" },
        isDate: { msg: "Date de début invalide" },
      },
    },
    dateFin: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        notNull: { msg: "La date de fin est obligatoire" },
        isDate: { msg: "Date de fin invalide" },
      },
    },
    statut: {
      type: DataTypes.ENUM(...STATUTS),
      allowNull: false,
      defaultValue: "en_attente",
      validate: {
        isIn: { args: [STATUTS], msg: "Statut invalide" },
      },
    },
    dateRetour: {
      type: DataTypes.DATEONLY,
    },
    commentaireRetour: {
      type: DataTypes.TEXT,
    },
    enRetard: {
      type: DataTypes.VIRTUAL,
      get() {
        const aujourdhui = new Date().toISOString().slice(0, 10);
        return this.statut === "en_cours" && this.dateFin < aujourdhui;
      },
    },
  },
  {
    sequelize,
    validate: {
      datesCoherentes() {
        if (this.dateDebut && this.dateFin && this.dateFin < this.dateDebut) {
          throw new Error("La date de fin doit être après la date de début");
        }
      },
    },
  }
);

export default Reservation;