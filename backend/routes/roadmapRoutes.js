const express = require('express');
const router = express.Router();
const {
  getRoadmap,
  generateRoadmap,
  syncRoadmapWithProgress,
  toggleTaskCompletion,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getRoadmap);
router.post('/generate', protect, generateRoadmap);
router.post('/sync', protect, syncRoadmapWithProgress);
router.patch('/tasks/:taskId', protect, toggleTaskCompletion);

module.exports = router;
