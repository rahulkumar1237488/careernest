const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.pdf', '.doc', '.docx'].includes(ext)) cb(null, true);
    else cb(new Error('Only PDF/DOC files allowed'));
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

// ⚠️ IMPORTANT: Static routes MUST come before dynamic /:jobId route

// Get user's own applications
router.get('/my', auth, async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { applicantId: req.user.id },
      include: [{
        model: Job,
        as: 'job',
        attributes: ['id', 'title', 'company', 'location', 'type', 'salaryMin', 'salaryMax', 'category'],
      }],
      order: [['createdAt', 'DESC']],
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get applications for a specific job (admin)
router.get('/job/:jobId', adminAuth, async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { jobId: req.params.jobId },
      include: [{
        model: User,
        as: 'applicant',
        attributes: ['id', 'name', 'email', 'phone', 'skills', 'experience'],
      }],
      order: [['createdAt', 'DESC']],
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update application status (admin)
router.put('/:id/status', adminAuth, async (req, res) => {
  try {
    const app = await Application.findByPk(req.params.id);
    if (!app) return res.status(404).json({ message: 'Not found' });
    await app.update({ status: req.body.status });
    res.json(app);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Withdraw/delete application
router.delete('/:id', auth, async (req, res) => {
  try {
    const app = await Application.findByPk(req.params.id);
    if (!app) return res.status(404).json({ message: 'Not found' });
    if (app.applicantId !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await app.destroy();
    res.json({ message: 'Application withdrawn' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Apply for a job — dynamic route LAST
router.post('/:jobId', auth, upload.single('resume'), async (req, res) => {
  try {
    const existing = await Application.findOne({
      where: { jobId: req.params.jobId, applicantId: req.user.id },
    });
    if (existing) return res.status(400).json({ message: 'Already applied to this job' });

    const application = await Application.create({
      jobId: req.params.jobId,
      applicantId: req.user.id,
      coverLetter: req.body.coverLetter || '',
      expectedSalary: req.body.expectedSalary || '',
      availableFrom: req.body.availableFrom || null,
      resume: req.file ? req.file.filename : req.body.resume || '',
    });

    await Job.increment('applicationsCount', { where: { id: req.params.jobId } });
    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
