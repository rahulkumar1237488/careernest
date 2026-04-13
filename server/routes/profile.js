const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const { auth } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'resume') {
      const ext = path.extname(file.originalname).toLowerCase();
      if (['.pdf', '.doc', '.docx'].includes(ext)) return cb(null, true);
      return cb(new Error('Resume must be PDF or DOC'));
    }
    if (file.fieldname === 'avatar') {
      const ext = path.extname(file.originalname).toLowerCase();
      if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return cb(null, true);
      return cb(new Error('Avatar must be an image'));
    }
    cb(null, true);
  },
});

// Update profile
router.put('/', auth, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'resume', maxCount: 1 }]), async (req, res) => {
  try {
    const updates = { ...req.body };

    // Handle array fields
    if (updates.skills) updates.skills = updates.skills.split(',').map((s) => s.trim()).filter(Boolean);
    if (updates.languages) updates.languages = updates.languages.split(',').map((s) => s.trim()).filter(Boolean);

    // Handle file uploads
    if (req.files?.avatar) updates.avatar = req.files.avatar[0].filename;
    if (req.files?.resume) updates.resume = req.files.resume[0].filename;

    // Remove empty strings for optional fields
    ['dob', 'gender'].forEach((f) => { if (updates[f] === '') updates[f] = null; });

    await User.update(updates, { where: { id: req.user.id } });
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get saved jobs
router.get('/saved-jobs', auth, async (req, res) => {
  try {
    const saved = await SavedJob.findAll({ where: { userId: req.user.id } });
    const jobIds = saved.map((s) => s.jobId);
    if (!jobIds.length) return res.json([]);
    const jobs = await Job.findAll({ where: { id: jobIds } });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Download resume
router.get('/resume/:filename', (req, res) => {
  const filePath = path.join(__dirname, '../uploads', req.params.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' });
  res.download(filePath);
});

module.exports = router;
