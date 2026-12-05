const express = require('express');
const router = express.Router();
const {
  startPracticeSession,
  submitPracticeSession,
  getPracticeHistory,
} = require('../controllers/practiceController');
const { protect } = require('../middleware/authMiddleware');

router.post('/start', protect, startPracticeSession);
router.post('/submit', protect, submitPracticeSession);
router.get('/history', protect, getPracticeHistory);

module.exports = router;
