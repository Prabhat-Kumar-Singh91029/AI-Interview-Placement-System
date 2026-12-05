const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getTaxonomy,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/questionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/taxonomy', getTaxonomy);
router.get('/', getQuestions);
router.get('/:id', getQuestionById);

// Admin-protected question management routes
router.post('/', protect, authorize('admin'), createQuestion);
router.put('/:id', protect, authorize('admin'), updateQuestion);
router.delete('/:id', protect, authorize('admin'), deleteQuestion);

module.exports = router;
