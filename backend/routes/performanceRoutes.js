const express = require('express');
const router = express.Router();
const {
  getPerformanceMetrics,
  getTopicBreakdown,
  getPersonalWeaknessReport,
  getProgressHistory,
  getInterviewComparison,
  getPlacementReadiness,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getPerformanceMetrics);
router.get('/topics', protect, getTopicBreakdown);
router.get('/weaknesses', protect, getPersonalWeaknessReport);
router.get('/history', protect, getProgressHistory);
router.get('/interview-comparison', protect, getInterviewComparison);
router.get('/readiness', protect, getPlacementReadiness);

module.exports = router;
