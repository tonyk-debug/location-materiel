import sequelize from "../config/database.js";
import { User, Categorie, Materiel, Reservation, Incident } from "../models/index.js";


const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log("Tables vidées et recréées");

    await User.create({ nom: "Admin", email: "admin@test.com", password: "admin123", role: "admin" });
    const alice = await User.create({ nom: "Alice", email: "alice@test.com", password: "user123" });
    const bob = await User.create({ nom: "Bob", email: "bob@test.com", password: "user123" });
    console.log("Utilisateurs créés");

    const [outillage, jardin, evenementiel] = await Categorie.bulkCreate([
      { nom: "Outillage", description: "Perceuses, scies, ponceuses..." },
      { nom: "Jardin", description: "Tondeuses, taille-haies..." },
      { nom: "Événementiel", description: "Tentes, sono, éclairage..." },
    ]);
    console.log("Catégories créées");

    const materiels = await Materiel.bulkCreate([
      { nom: "Perceuse visseuse", reference: "OUT-001", prixJour: 12, CategorieId: outillage.id },
      { nom: "Scie circulaire", reference: "OUT-002", prixJour: 18, CategorieId: outillage.id },
      { nom: "Ponceuse orbitale", reference: "OUT-003", prixJour: 10, CategorieId: outillage.id },
      { nom: "Marteau-piqueur", reference: "OUT-004", prixJour: 35, CategorieId: outillage.id, etat: "en_maintenance" },
      { nom: "Tondeuse thermique", reference: "JAR-001", prixJour: 25, CategorieId: jardin.id },
      { nom: "Taille-haie électrique", reference: "JAR-002", prixJour: 15, CategorieId: jardin.id },
      { nom: "Débroussailleuse", reference: "JAR-003", prixJour: 20, CategorieId: jardin.id },
      { nom: "Tente de réception 3x6 m", reference: "EVT-001", prixJour: 60, CategorieId: evenementiel.id },
      { nom: "Enceinte sono 500 W", reference: "EVT-002", prixJour: 40, CategorieId: evenementiel.id },
      { nom: "Projecteur LED", reference: "EVT-003", prixJour: 8, CategorieId: evenementiel.id, etat: "hors_service" },
    ], { validate: true });
    console.log("Matériels créés");

    const reservations = await Reservation.bulkCreate([
      { UserId: alice.id, MaterielId: materiels[0].id, dateDebut: "2026-12-05", dateFin: "2026-12-07", statut: "en_attente" },
      { UserId: alice.id, MaterielId: materiels[4].id, dateDebut: "2026-11-10", dateFin: "2026-11-12", statut: "rendue", dateRetour: "2026-11-12", commentaireRetour: "Rendue propre, moteur à vérifier" },
      { UserId: bob.id, MaterielId: materiels[7].id, dateDebut: "2026-12-20", dateFin: "2026-12-21", statut: "validee" },
      { UserId: bob.id, MaterielId: materiels[1].id, dateDebut: "2026-12-01", dateFin: "2026-12-03", statut: "refusee" },
      { UserId: bob.id, MaterielId: materiels[8].id, dateDebut: "2026-12-15", dateFin: "2026-12-16", statut: "annulee" },
      { UserId: alice.id, MaterielId: materiels[2].id, dateDebut: "2026-11-25", dateFin: "2026-11-30", statut: "en_cours" },
      { UserId: bob.id, MaterielId: materiels[5].id, dateDebut: "2026-12-02", dateFin: "2026-12-10", statut: "en_cours" },
    ], { validate: true });
    console.log("Réservations créées");
    
    await Incident.bulkCreate([
      { UserId: alice.id, MaterielId: materiels[4].id, ReservationId: reservations[1].id, description: "Le moteur cale au démarrage", gravite: "majeure", statut: "ouvert" },
      { UserId: bob.id, MaterielId: materiels[7].id, ReservationId: reservations[2].id, description: "Une sardine manquante", gravite: "mineure", statut: "resolu" },
    ], { validate: true });
    console.log("Incidents créés");

  } catch (err) {
    console.error("Erreur pendant le seed :", err.message);
  } finally {
    await sequelize.close();
  }
};

seed();