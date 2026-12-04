import { Model, DataTypes } from "sequelize";
import bcrypt from "bcryptjs";
import sequelize from "../config/database.js";

class User extends Model {
  async checkPassword(password) {
    return bcrypt.compare(password, this.password);   // check le password du user compare le avec le password hache dans le db
  }
  toJSON() {
    const values = { ...this.get() };
    delete values.password;
    return values;
  } 
}
User.init(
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
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("user", "admin"),
      allowNull: false,
      defaultValue: "user",
    },
  },
    {
    sequelize,
    defaultScope: {
      attributes: { exclude: ["password"] },
    },
    scopes: {
      withPassword: {
        attributes: { exclude: [] },
      },
    },
  }
);

async function hashPassword(user) {
  user.password = await bcrypt.hash(user.password, 10);
}

User.addHook("beforeCreate", hashPassword);

User.addHook("beforeUpdate", (user) => {
  if (user.changed("password")) {
    return hashPassword(user);
  }
});

export default User;