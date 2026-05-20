/**
 * Job Model
 * Represents job listings created by recruiters
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Job = sequelize.define('Job', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    recruiterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'recruiter_id',
      references: { model: 'users', key: 'id' },
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    employmentType: {
      type: DataTypes.STRING,
      defaultValue: 'full-time',
      field: 'employment_type',
    },
    minExperience: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'min_experience',
    },
    maxExperience: {
      type: DataTypes.INTEGER,
      defaultValue: 99,
      field: 'max_experience',
    },
    salaryRange: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'salary_range',
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'open',
    },
  }, {
    tableName: 'jobs',
    underscored: true,
    indexes: [
      { fields: ['recruiter_id'] },
      { fields: ['status'] },
      { fields: ['employment_type'] },
      { fields: ['location'] },
    ],
  });

  return Job;
};
