const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadResumeFile,
  deleteResumeFile,
  compareResumeWithJD,
  getJdTemplates,
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

router.get('/', protect, getProfile);
router.put('/', protect, updateProfile);
router.post('/resume', protect, uploadResume.single('resume'), uploadResumeFile);
router.delete('/resume', protect, deleteResumeFile);
router.post('/resume/compare-jd', protect, compareResumeWithJD);
router.get('/resume/templates', protect, getJdTemplates);

module.exports = router;
