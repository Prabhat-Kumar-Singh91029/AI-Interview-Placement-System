const express = require('express');
const router = express.Router();
const {
  getPlatformStatistics,
  getStudents,
  getStudentDetails,
  toggleStudentStatus,
  getAdminInterviews,
} = require('../controllers/adminController');
const {
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/questionController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require JWT and 'admin' role
router.use(protect, authorize('admin'));

router.get('/statistics', getPlatformStatistics);
router.get('/students', getStudents);
router.get('/students/:id', getStudentDetails);
router.patch('/students/:id/status', toggleStudentStatus);
router.get('/interviews', getAdminInterviews);

// Question management endpoints under /api/admin/questions
router.post('/questions', createQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);

module.exports = router;
