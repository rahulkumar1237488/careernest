const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Job = sequelize.define('Job', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  company: { type: DataTypes.STRING, allowNull: false },
  companyLogo: { type: DataTypes.STRING, defaultValue: '' },
  location: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.ENUM('Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'), defaultValue: 'Full-time' },
  category: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  requirements: { type: DataTypes.TEXT, defaultValue: '', get() { const v = this.getDataValue('requirements'); return v ? v.split('||') : []; }, set(val) { this.setDataValue('requirements', Array.isArray(val) ? val.join('||') : val); } },
  responsibilities: { type: DataTypes.TEXT, defaultValue: '', get() { const v = this.getDataValue('responsibilities'); return v ? v.split('||') : []; }, set(val) { this.setDataValue('responsibilities', Array.isArray(val) ? val.join('||') : val); } },
  skills: { type: DataTypes.TEXT, defaultValue: '', get() { const v = this.getDataValue('skills'); return v ? v.split(',') : []; }, set(val) { this.setDataValue('skills', Array.isArray(val) ? val.join(',') : val); } },
  salaryMin: { type: DataTypes.INTEGER, defaultValue: null },
  salaryMax: { type: DataTypes.INTEGER, defaultValue: null },
  experience: { type: DataTypes.STRING, defaultValue: '0-1 years' },
  openings: { type: DataTypes.INTEGER, defaultValue: 1 },
  deadline: { type: DataTypes.DATE, defaultValue: null },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  postedBy: { type: DataTypes.INTEGER, defaultValue: null },
  applicationsCount: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { tableName: 'jobs', timestamps: true });

module.exports = Job;
