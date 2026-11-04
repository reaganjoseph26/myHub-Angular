const { DataTypes } = require("sequelize");
const sequelize = require("../connection.js");
const User = require("./user.js");

const project = sequelize.define(
  "projects",
  {
    sys_id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    title: {
      type: DataTypes.CHAR(50),
      allowNull: false,
    },
    description: {
      type: DataTypes.CHAR(125),
      allowNull: true,
    },
    link: {
      type: DataTypes.CHAR(80),
      allowNull: false,
    },
    projectImage: {
      type: DataTypes.BLOB("long"),
      allowNull: true,
    },
    votes: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "projects",
    timestamps: false,
  },
);

// project.belongsTo(User, {
//   foreignKey: "user",
//   targetKey: "id", // References the 'id' column on the User model
// });

project.associate = (models) => {
  // Pass the model directly from the loaded models object
  project.belongsTo(models.User, {
    through: "projects",
    foreignKey: "user",
  });
};

module.exports = project;
