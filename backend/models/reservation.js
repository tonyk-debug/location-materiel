import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database.js";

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
    },
    dateFin: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    statut: {
      type: DataTypes.ENUM("en_attente", "validee", "refusee", "annulee", "terminee"),
      allowNull: false,
      defaultValue: "en_attente",
    },
  },
  {
    sequelize,
    validate: {
      datesCoherentes() {
        if (this.dateFin < this.dateDebut) {
          throw new Error("La date de fin doit être après la date de début");
        }
      },
    },
  }
);

export default Reservation;