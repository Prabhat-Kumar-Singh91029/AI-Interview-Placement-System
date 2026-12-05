const express = require('express');
const router = express.Router();
const { generateQuestion, evaluateAnswer } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate-question', protect, generateQuestion);
router.post('/evaluate-answer', protect, evaluateAnswer);

module.exports = router;
