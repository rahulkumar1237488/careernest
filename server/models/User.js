const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('user', 'admin'), defaultValue: 'user' },
  phone: { type: DataTypes.STRING, defaultValue: '' },
  location: { type: DataTypes.STRING, defaultValue: '' },
  bio: { type: DataTypes.TEXT, defaultValue: '' },
  avatar: { type: DataTypes.STRING, defaultValue: '' },
  resume: { type: DataTypes.STRING, defaultValue: '' },

  // Professional
  skills: {
    type: DataTypes.TEXT, defaultValue: '',
    get() { const v = this.getDataValue('skills'); return v ? v.split(',').filter(Boolean) : []; },
    set(val) { this.setDataValue('skills', Array.isArray(val) ? val.join(',') : val || ''); },
  },
  experience: { type: DataTypes.STRING, defaultValue: '' },
  currentJobTitle: { type: DataTypes.STRING, defaultValue: '' },
  currentCompany: { type: DataTypes.STRING, defaultValue: '' },
  expectedSalary: { type: DataTypes.STRING, defaultValue: '' },
  noticePeriod: { type: DataTypes.STRING, defaultValue: '' },

  // Education
  education: { type: DataTypes.STRING, defaultValue: '' },
  college: { type: DataTypes.STRING, defaultValue: '' },
  degree: { type: DataTypes.STRING, defaultValue: '' },
  graduationYear: { type: DataTypes.STRING, defaultValue: '' },

  // Personal
  dob: { type: DataTypes.DATEONLY, defaultValue: null },
  gender: { type: DataTypes.ENUM('Male', 'Female', 'Other', 'Prefer not to say'), defaultValue: null },

  // Online presence
  linkedin: { type: DataTypes.STRING, defaultValue: '' },
  github: { type: DataTypes.STRING, defaultValue: '' },
  portfolio: { type: DataTypes.STRING, defaultValue: '' },

  // Extra
  languages: {
    type: DataTypes.TEXT, defaultValue: '',
    get() { const v = this.getDataValue('languages'); return v ? v.split(',').filter(Boolean) : []; },
    set(val) { this.setDataValue('languages', Array.isArray(val) ? val.join(',') : val || ''); },
  },
  certifications: { type: DataTypes.TEXT, defaultValue: '' },
  projects: { type: DataTypes.TEXT, defaultValue: '' },
}, { tableName: 'users', timestamps: true });

module.exports = User;
