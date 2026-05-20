/**
 * Skill Model
 * Master list of skills used for matching
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Skill = sequelize.define('Skill', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      defaultValue: 'technical',
    },
  }, {
    tableName: 'skills',
    underscored: true,
    timestamps: false,
    indexes: [
      { fields: ['name'], unique: true },
      { fields: ['category'] },
    ],
  });

  return Skill;
};
