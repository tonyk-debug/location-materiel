import User from "./user.js";
import Categorie from "./categorie.js";
import Materiel from "./materiel.js";
import Reservation from "./reservation.js";
import Incident from "./incident.js";

Categorie.hasMany(Materiel, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });
Materiel.belongsTo(Categorie, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });

User.hasMany(Reservation, { onDelete: "SET NULL" });
Reservation.belongsTo(User, { onDelete: "SET NULL" });

Materiel.hasMany(Reservation, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });
Reservation.belongsTo(Materiel, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });

User.hasMany(Incident, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });
Incident.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: "CASCADE" });

Materiel.hasMany(Incident, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });
Incident.belongsTo(Materiel, { foreignKey: { allowNull: false }, onDelete: "RESTRICT" });

Reservation.hasMany(Incident);
Incident.belongsTo(Reservation);

export { User, Categorie, Materiel, Reservation, Incident };
