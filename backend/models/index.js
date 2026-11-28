import User from "./user.js";
import Categorie from "./categorie.js";
import Materiel from "./materiel.js";

Categorie.hasMany(Materiel);
Materiel.belongsTo(Categorie);

export { User, Categorie, Materiel };