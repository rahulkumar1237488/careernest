const router = require('express').Router();
const { Op } = require('sequelize');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const bcrypt = require('bcryptjs');
const { adminAuth } = require('../middleware/auth');

// Dashboard stats
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const [totalUsers, totalJobs, totalApplications, activeJobs] = await Promise.all([
      User.count({ where: { role: 'user' } }),
      Job.count(),
      Application.count(),
      Job.count({ where: { isActive: true } }),
    ]);

    const recentApplications = await Application.findAll({
      include: [
        { model: User, as: 'applicant', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', attributes: ['id', 'title', 'company'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 5,
    });

    const recentJobs = await Job.findAll({ order: [['createdAt', 'DESC']], limit: 5 });

    res.json({ totalUsers, totalJobs, totalApplications, activeJobs, recentApplications, recentJobs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const where = { role: 'user' };
    if (search) where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (page - 1) * limit,
    });
    res.json({ users: rows, total: count, pages: Math.ceil(count / limit) });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get applications of a specific user (admin) — MUST be before /users/:id
router.get('/users/:id/applications', adminAuth, async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { applicantId: req.params.id },
      include: [{ model: Job, as: 'job', attributes: ['id', 'title', 'company', 'location', 'type'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get saved jobs count per user (admin) — MUST be before /users/:id
router.get('/users/:id/saved-count', adminAuth, async (req, res) => {
  try {
    const SavedJob = require('../models/SavedJob');
    const count = await SavedJob.count({ where: { userId: req.params.id } });
    res.json({ count });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single user — AFTER sub-routes
router.get('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user
router.put('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password, ...rest } = req.body;
    if (password) rest.password = await bcrypt.hash(password, 12);
    await user.update(rest);
    const updated = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    res.json(updated);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    await Application.destroy({ where: { applicantId: req.params.id } });
    await User.destroy({ where: { id: req.params.id } });
    res.json({ message: 'User deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// All applications
router.get('/applications', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 15, status } = req.query;
    const where = status ? { status } : {};
    const { count, rows } = await Application.findAndCountAll({
      where,
      include: [
        { model: User, as: 'applicant', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', attributes: ['id', 'title', 'company'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (page - 1) * limit,
    });
    res.json({ applications: rows, total: count, pages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
