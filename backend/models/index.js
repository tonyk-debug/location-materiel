import User from "./user.js";
import Categorie from "./categorie.js";
import Materiel from "./materiel.js";
import Reservation from "./reservation.js";

Categorie.hasMany(Materiel, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });
Materiel.belongsTo(Categorie, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });

User.hasMany(Reservation);
Reservation.belongsTo(User);

Materiel.hasMany(Reservation);
Reservation.belongsTo(Materiel);

export { User, Categorie, Materiel, Reservation };
