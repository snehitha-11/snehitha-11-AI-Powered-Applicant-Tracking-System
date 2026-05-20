/**
 * ResumeSkill Model
 * Junction table linking parsed resumes to identified skills
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ResumeSkill = sequelize.define('ResumeSkill', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    resumeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'resume_id',
      references: { model: 'resume_data', key: 'id' },
    },
    skillId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'skill_id',
      references: { model: 'skills', key: 'id' },
    },
    proficiency: {
      type: DataTypes.STRING,
      defaultValue: 'intermediate',
    },
  }, {
    tableName: 'resume_skills',
    underscored: true,
    timestamps: false,
    indexes: [
      { fields: ['resume_id', 'skill_id'], unique: true },
    ],
  });

  return ResumeSkill;
};
