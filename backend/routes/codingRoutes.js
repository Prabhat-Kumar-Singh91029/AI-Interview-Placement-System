const express = require('express');
const router = express.Router();
const {
  getCodingProblems,
  getProblemById,
  runSampleTestCases,
  submitCodeSolution,
  getSubmissionHistory,
  getCodingStats,
} = require('../controllers/codingController');
const { protect } = require('../middleware/authMiddleware');

router.get('/problems', protect, getCodingProblems);
router.get('/problems/:id', protect, getProblemById);
router.post('/problems/:id/run', protect, runSampleTestCases);
router.post('/problems/:id/submit', protect, submitCodeSolution);
router.get('/submissions', protect, getSubmissionHistory);
router.get('/stats', protect, getCodingStats);

module.exports = router;
