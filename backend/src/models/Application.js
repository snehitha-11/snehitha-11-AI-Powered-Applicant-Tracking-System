/**
 * Application Model
 * Tracks job applications with match scoring data
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Application = sequelize.define('Application', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'job_id',
      references: { model: 'jobs', key: 'id' },
    },
    resumeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'resume_id',
      references: { model: 'resume_data', key: 'id' },
    },
    matchScore: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      field: 'match_score',
    },
    missingSkills: {
      type: DataTypes.JSON,
      defaultValue: [],
      field: 'missing_skills',
      comment: 'Array of skill names the candidate is missing',
    },
    recommendations: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: 'Array of improvement suggestions',
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'pending',
    },
    appliedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'applied_at',
    },
  }, {
    tableName: 'applications',
    underscored: true,
    indexes: [
      { fields: ['user_id', 'job_id'], unique: true },
      { fields: ['job_id'] },
      { fields: ['status'] },
      { fields: ['match_score'] },
    ],
  });

  return Application;
};
