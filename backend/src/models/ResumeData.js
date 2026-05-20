/**
 * ResumeData Model
 * Stores parsed resume information for candidates
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ResumeData = sequelize.define('ResumeData', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
    },
    filePath: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'file_path',
    },
    fileName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'file_name',
    },
    rawText: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'raw_text',
    },
    experience: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: 'Array of work experience entries',
    },
    education: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: 'Array of education entries',
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    yearsOfExperience: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      field: 'years_of_experience',
    },
    parsedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'parsed_at',
    },
  }, {
    tableName: 'resume_data',
    underscored: true,
    indexes: [
      { fields: ['user_id'], unique: true },
    ],
  });

  return ResumeData;
};
