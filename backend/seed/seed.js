import sequelize from "../config/database.js";
import { User, Categorie, Materiel } from "../models/index.js";


const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log("Tables vidées et recréées");

    await User.create({ nom: "Admin", email: "admin@test.com", password: "admin123", role: "admin" });
    await User.create({ nom: "Alice", email: "alice@test.com", password: "user123" });
    await User.create({ nom: "Bob", email: "bob@test.com", password: "user123" });
    console.log("Utilisateurs créés");

    const [outillage, jardin, evenementiel] = await Categorie.bulkCreate([
      { nom: "Outillage", description: "Perceuses, scies, ponceuses..." },
      { nom: "Jardin", description: "Tondeuses, taille-haies..." },
      { nom: "Événementiel", description: "Tentes, sono, éclairage..." },
    ]);
    console.log("Catégories créées");

    await Materiel.bulkCreate([
      { nom: "Perceuse visseuse", prixJour: 12, CategorieId: outillage.id },
      { nom: "Scie circulaire", prixJour: 18, CategorieId: outillage.id },
      { nom: "Ponceuse orbitale", prixJour: 10, CategorieId: outillage.id },
      { nom: "Marteau-piqueur", prixJour: 35, CategorieId: outillage.id, disponible: false },
      { nom: "Tondeuse thermique", prixJour: 25, CategorieId: jardin.id },
      { nom: "Taille-haie électrique", prixJour: 15, CategorieId: jardin.id },
      { nom: "Débroussailleuse", prixJour: 20, CategorieId: jardin.id },
      { nom: "Tente de réception 3x6 m", prixJour: 60, CategorieId: evenementiel.id },
      { nom: "Enceinte sono 500 W", prixJour: 40, CategorieId: evenementiel.id },
      { nom: "Projecteur LED", prixJour: 8, CategorieId: evenementiel.id },
    ]);
    console.log("Matériels créés");
    
  } catch (err) {
    console.error("Erreur pendant le seed :", err.message);
  } finally {
    await sequelize.close();
  }
};

seed();