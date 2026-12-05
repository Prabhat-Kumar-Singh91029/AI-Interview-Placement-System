const express = require('express');
const router = express.Router();
const { analyzeSkillGap, getAvailableRoles } = require('../controllers/skillGapController');
const { protect } = require('../middleware/authMiddleware');

router.post('/gap-analysis', protect, analyzeSkillGap);
router.get('/roles', protect, getAvailableRoles);

module.exports = router;
