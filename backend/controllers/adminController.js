const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Question = require('../models/Question');
const Interview = require('../models/Interview');
const PracticeAttempt = require('../models/PracticeAttempt');
const Performance = require('../models/Performance');

// @desc    Get aggregate placement & platform statistics
// @route   GET /api/admin/statistics
// @access  Private/Admin
const getPlatformStatistics = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalInterviews = await Interview.countDocuments();
    const totalQuestions = await Question.countDocuments();
    const totalPracticeAttempts = await PracticeAttempt.countDocuments();

    // Average interview score
    const completedInterviews = await Interview.find({ status: 'completed' });
    const avgInterviewScore = completedInterviews.length > 0
      ? Math.round(completedInterviews.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / completedInterviews.length)
      : 76;

    // Distribution by target roles
    const roleDistribution = await StudentProfile.aggregate([
      { $group: { _id: '$targetRole', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Questions by category
    const categoryDistribution = await Question.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      statistics: {
        totalStudents,
        totalInterviews,
        totalQuestions,
        totalPracticeAttempts,
        avgInterviewScore,
        roleDistribution,
        categoryDistribution,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get list of registered students with search & pagination
// @route   GET /api/admin/students
// @access  Private/Admin
const getStudents = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const query = { role: 'student' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Combine with profiles
    const userIds = users.map((u) => u._id);
    const profiles = await StudentProfile.find({ userId: { $in: userIds } });
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    const studentList = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      isActive: u.isActive,
      createdAt: u.createdAt,
      profile: profileMap.get(u._id.toString()) || null,
    }));

    res.status(200).json({
      success: true,
      count: studentList.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      students: studentList,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed individual student profile & performance history
// @route   GET /api/admin/students/:id
// @access  Private/Admin
const getStudentDetails = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' }).select('-password');
    if (!student) {
      res.status(404);
      return next(new Error('Student not found.'));
    }

    const profile = await StudentProfile.findOne({ userId: student._id });
    const performances = await Performance.find({ userId: student._id });
    const interviews = await Interview.find({ userId: student._id }).sort({ createdAt: -1 });
    const practiceAttempts = await PracticeAttempt.find({ userId: student._id }).sort({ attemptedAt: -1 }).limit(10);

    res.status(200).json({
      success: true,
      student,
      profile,
      performances,
      interviews,
      recentPractice: practiceAttempts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle student active/deactivated status
// @route   PATCH /api/admin/students/:id/status
// @access  Private/Admin
const toggleStudentStatus = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      res.status(404);
      return next(new Error('Student not found.'));
    }

    student.isActive = !student.isActive;
    await student.save();

    res.status(200).json({
      success: true,
      message: `Student account has been ${student.isActive ? 'activated' : 'deactivated'}.`,
      isActive: student.isActive,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent platform-wide interviews for admin monitoring
// @route   GET /api/admin/interviews
// @access  Private/Admin
const getAdminInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlatformStatistics,
  getStudents,
  getStudentDetails,
  toggleStudentStatus,
  getAdminInterviews,
};
