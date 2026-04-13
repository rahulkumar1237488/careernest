const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Application = sequelize.define('Application', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  jobId: { type: DataTypes.INTEGER, allowNull: false },
  applicantId: { type: DataTypes.INTEGER, allowNull: false },
  coverLetter: { type: DataTypes.TEXT, defaultValue: '' },
  resume: { type: DataTypes.STRING, defaultValue: '' },
  status: { type: DataTypes.ENUM('Pending', 'Reviewed', 'Shortlisted', 'Rejected', 'Hired'), defaultValue: 'Pending' },
  expectedSalary: { type: DataTypes.STRING, defaultValue: '' },
  availableFrom: { type: DataTypes.DATE, defaultValue: null },
}, { tableName: 'applications', timestamps: true });

module.exports = Application;
