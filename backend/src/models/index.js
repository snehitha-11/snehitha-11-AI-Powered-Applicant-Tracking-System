/**
 * Models Index
 * Initializes all Sequelize models and defines associations
 */
const sequelize = require('../config/database');

// Initialize models
const User = require('./User')(sequelize);
const Job = require('./Job')(sequelize);
const Skill = require('./Skill')(sequelize);
const JobSkill = require('./JobSkill')(sequelize);
const ResumeData = require('./ResumeData')(sequelize);
const ResumeSkill = require('./ResumeSkill')(sequelize);
const Application = require('./Application')(sequelize);

// ─── Associations ───

// User <-> Job (Recruiter creates jobs)
User.hasMany(Job, { foreignKey: 'recruiterId', as: 'jobs' });
Job.belongsTo(User, { foreignKey: 'recruiterId', as: 'recruiter' });

// User <-> ResumeData (Candidate has one resume)
User.hasOne(ResumeData, { foreignKey: 'userId', as: 'resume' });
ResumeData.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User <-> Application
User.hasMany(Application, { foreignKey: 'userId', as: 'applications' });
Application.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Job <-> JobSkill <-> Skill (Many-to-many through junction)
Job.hasMany(JobSkill, { foreignKey: 'jobId', as: 'jobSkills' });
JobSkill.belongsTo(Job, { foreignKey: 'jobId' });
Skill.hasMany(JobSkill, { foreignKey: 'skillId', as: 'jobSkills' });
JobSkill.belongsTo(Skill, { foreignKey: 'skillId', as: 'skill' });

// Job <-> Application
Job.hasMany(Application, { foreignKey: 'jobId', as: 'applications' });
Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

// ResumeData <-> ResumeSkill <-> Skill
ResumeData.hasMany(ResumeSkill, { foreignKey: 'resumeId', as: 'resumeSkills' });
ResumeSkill.belongsTo(ResumeData, { foreignKey: 'resumeId' });
Skill.hasMany(ResumeSkill, { foreignKey: 'skillId', as: 'resumeSkills' });
ResumeSkill.belongsTo(Skill, { foreignKey: 'skillId', as: 'skill' });

// ResumeData <-> Application
ResumeData.hasMany(Application, { foreignKey: 'resumeId', as: 'applications' });
Application.belongsTo(ResumeData, { foreignKey: 'resumeId', as: 'resume' });

module.exports = {
  sequelize,
  User,
  Job,
  Skill,
  JobSkill,
  ResumeData,
  ResumeSkill,
  Application,
};
