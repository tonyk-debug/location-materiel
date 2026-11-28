import sequelize from "../config/database.js";
import { User } from "../models/index.js";

const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log("Tables vidées et recréées");

    await User.create({ nom: "Admin", email: "admin@test.com", password: "admin123", role: "admin" });
    await User.create({ nom: "Alice", email: "alice@test.com", password: "user123" });
    await User.create({ nom: "Bob", email: "bob@test.com", password: "user123" });
    console.log("Utilisateurs créés");
  } catch (err) {
    console.error("Erreur pendant le seed :", err.message);
  } finally {
    await sequelize.close();
  }
};

seed();