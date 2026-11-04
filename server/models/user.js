// 1. Initialize connection
const { DataTypes } = require("sequelize");
const sequelize = require("../connection.js");
const bcrypt = require("bcrypt");
const userSettings = require("./userSettings.js");
const userProfile = require("./userProfile.js");
//const Roles = require("./roles.js");
const Follows = require("./follows.js");
const projects = require("./projects.js");

// 2. Define User model
const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    username: {
      type: DataTypes.CHAR(20),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    firstname: { type: DataTypes.CHAR(20), allowNull: false },
    lastname: { type: DataTypes.CHAR(20), allowNull: false },
    email: {
      type: DataTypes.CHAR(40),
      allowNull: true,
      unique: true,
      validate: {
        isEmailTrueOrEmpty(value) {
          if (value !== null && value !== "" && value !== undefined) {
            const validator = require("validator");
            if (!validator.isEmail(value.trim())) {
              throw new Error("Must be a valid email address");
            }
          }
        },
      },
    },
    top_developer: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    gender: { type: DataTypes.CHAR(60), allowNull: false, trim: true },
    race_ethnicity: { type: DataTypes.CHAR(60), allowNull: false, trim: true },
    country: { type: DataTypes.CHAR(140), allowNull: true, trim: true },
    city: { type: DataTypes.CHAR(60), allowNull: true, trim: true },
    state: { type: DataTypes.CHAR(10), allowNull: true, trim: true },
    zip_code: { type: DataTypes.CHAR(20), allowNull: true, trim: true },
    top_developer_weeks: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    top_project_weeks: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
  },
  {
    // 1. Automatically hide password when querying users
    defaultScope: {
      attributes: { exclude: ["password", "createdAt", "updatedAt"] },
    },
    scopes: {
      withPassword: {
        attributes: { include: ["password"] },
      },
    },
    hooks: {
      // 2. Hash the password before saving a new user
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed("password")) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
    },
  },

  {
    tableName: "Users",
    timestamps: true,
  },
);

User.hasOne(userSettings, {
  onDelete: "CASCADE", // Deletes settings automatically if user is deleted
  onUpdate: "CASCADE",
});

User.hasOne(userProfile, { foreignKey: "userId" });
User.belongsToMany(User, {
  as: "Followers",
  through: Follows,
  foreignKey: "following_id",
  otherKey: "follower_id",
  onDelete: "NO ACTION",
});

User.belongsToMany(User, {
  as: "Following",
  through: Follows,
  foreignKey: "follower_id",
  otherKey: "following_id",
  onDelete: "CASCADE",
});

// User.hasMany(projects, {
//   through: projects,
//   foreignKey: "user", // References the 'id' of User in the junction table
//   otherKey: "id", // References the 'id' of Project in the junction table
// });

userSettings.belongsTo(User);
userProfile.belongsTo(User);

module.exports = User;
