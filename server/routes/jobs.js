const router = require('express').Router();
const { Op } = require('sequelize');
const Job = require('../models/Job');
const User = require('../models/User');
const SavedJob = require('../models/SavedJob');
const { auth, adminAuth } = require('../middleware/auth');

// Get all jobs with filters
router.get('/', async (req, res) => {
  try {
    const { search, location, type, category, page = 1, limit = 10, isActive } = req.query;
    const where = {};
    if (isActive === 'all') { /* no filter */ }
    else if (isActive === 'false') where.isActive = false;
    else where.isActive = true;

    if (search) where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { company: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } },
    ];
    if (location) where.location = { [Op.like]: `%${location}%` };
    if (type) where.type = type;
    if (category) where.category = category;

    const offset = (page - 1) * limit;
    const { count, rows } = await Job.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: Number(offset),
    });

    res.json({ jobs: rows, total: count, pages: Math.ceil(count / limit), currentPage: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create job (admin)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { salary, ...rest } = req.body;
    const job = await Job.create({
      ...rest,
      salaryMin: salary?.min || null,
      salaryMax: salary?.max || null,
      postedBy: req.user.id,
    });
    res.status(201).json(formatJob(job));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update job (admin)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    const { salary, ...rest } = req.body;
    // coerce isActive to boolean if sent as string
    if (rest.isActive !== undefined) rest.isActive = rest.isActive === true || rest.isActive === 'true';
    await job.update({
      ...rest,
      ...(salary && { salaryMin: salary.min, salaryMax: salary.max }),
    });
    await job.reload();
    res.json(formatJob(job));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete job (admin)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Job.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Job deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Save/unsave job
router.post('/:id/save', auth, async (req, res) => {
  try {
    const existing = await SavedJob.findOne({ where: { userId: req.user.id, jobId: req.params.id } });
    if (existing) {
      await existing.destroy();
    } else {
      await SavedJob.create({ userId: req.user.id, jobId: req.params.id });
    }
    const savedJobs = await SavedJob.findAll({ where: { userId: req.user.id } });
    res.json({ saved: !existing, savedJobs: savedJobs.map((s) => s.jobId) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Helper to format job with salary object for frontend compatibility
function formatJob(job) {
  const j = job.toJSON();
  j.salary = { min: j.salaryMin, max: j.salaryMax };
  return j;
}

module.exports = router;
