/**
 * JobSkill Model
 * Junction table linking jobs to required skills
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const JobSkill = sequelize.define('JobSkill', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'job_id',
      references: { model: 'jobs', key: 'id' },
    },
    skillId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'skill_id',
      references: { model: 'skills', key: 'id' },
    },
    isRequired: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_required',
    },
  }, {
    tableName: 'job_skills',
    underscored: true,
    timestamps: false,
    indexes: [
      { fields: ['job_id', 'skill_id'], unique: true },
    ],
  });

  return JobSkill;
};
