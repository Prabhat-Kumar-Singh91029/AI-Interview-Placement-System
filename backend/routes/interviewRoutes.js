const express = require('express');
const router = express.Router();
const {
  startInterview,
  submitInterviewAnswer,
  completeInterview,
  getInterviewHistory,
  getInterviewById,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

router.post('/start', protect, startInterview);
router.get('/history', protect, getInterviewHistory);
router.get('/:id', protect, getInterviewById);
router.post('/:id/answer', protect, submitInterviewAnswer);
router.post('/:id/complete', protect, completeInterview);

module.exports = router;
