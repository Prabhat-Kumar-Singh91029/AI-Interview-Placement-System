const CompanyPrep = require('../models/CompanyPrep');
const Question = require('../models/Question');
const CodingProblem = require('../models/CodingProblem');
const { ensureDefaultCompaniesSeeded } = require('../utils/seedCompanies');
const { analyzePersonalWeaknesses } = require('../services/weaknessDetector');

// @desc    Get all active configurable company preparation tracks
// @route   GET /api/companies
// @access  Private (or Public)
const getCompanies = async (req, res, next) => {
  try {
    // Auto-seed defaults on first call if collection is empty
    const count = await CompanyPrep.countDocuments();
    if (count === 0) {
      await ensureDefaultCompaniesSeeded();
    }

    const { category, includeInactive } = req.query;
    const query = {};
    if (includeInactive !== 'true' || req.user?.role !== 'admin') {
      query.isActive = true;
    }
    if (category && category !== 'All') {
      query.category = category;
    }

    const companies = await CompanyPrep.find(query).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get full preparation pack for a specific company (including matched DB questions, coding & student readiness)
// @route   GET /api/companies/:slug
// @access  Private
const getCompanyBySlug = async (req, res, next) => {
  try {
    const count = await CompanyPrep.countDocuments();
    if (count === 0) {
      await ensureDefaultCompaniesSeeded();
    }

    const company = await CompanyPrep.findOne({ slug: req.params.slug.toLowerCase() });
    if (!company) {
      res.status(404);
      return next(new Error('Company preparation module not found.'));
    }

    // Fetch matching Coding Problems tagged with this company
    const codingProblems = await CodingProblem.find({
      companyTags: { $regex: new RegExp(`^${company.name}$`, 'i') },
    }).select('title slug category difficulty topic companyTags');

    // Fetch matching Practice Questions covering the company's key focus topics
    const topicRegexes = (company.keyFocusTopics || []).map((t) => new RegExp(t, 'i'));
    const relatedQuestions = topicRegexes.length
      ? await Question.find({
          $or: [{ topic: { $in: topicRegexes } }, { tags: { $regex: new RegExp(company.name, 'i') } }],
        })
          .limit(12)
          .select('question category topic difficulty options correctAnswer explanation')
      : [];

    // Calculate student's real readiness for this company's focus topics
    let topicReadiness = [];
    let companyReadinessScore = null;
    if (req.user) {
      const weaknessReport = await analyzePersonalWeaknesses(req.user._id);
      const perfMap = new Map(
        (weaknessReport.subjectPerformance || []).map((s) => [s.subject.toLowerCase(), s])
      );

      topicReadiness = (company.keyFocusTopics || []).map((topic) => {
        const match =
          perfMap.get(topic.toLowerCase()) ||
          Array.from(perfMap.values()).find((v) =>
            v.subject.toLowerCase().includes(topic.toLowerCase())
          );

        return {
          topic,
          score: match ? match.averageScore : null,
          status: match ? match.status : 'Not Attempted',
        };
      });

      const attempted = topicReadiness.filter((t) => t.score !== null);
      if (attempted.length > 0) {
        companyReadinessScore = Math.round(
          attempted.reduce((acc, t) => acc + t.score, 0) / attempted.length
        );
      }
    }

    res.status(200).json({
      success: true,
      company,
      codingProblems,
      relatedQuestions,
      topicReadiness,
      companyReadinessScore,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new configurable company preparation category (Admin only)
// @route   POST /api/companies
// @access  Private/Admin
const createCompany = async (req, res, next) => {
  try {
    const {
      name,
      category = 'Service-Based',
      tagline = '',
      description = '',
      rolesOffered = [],
      hiringProcess = [],
      keyFocusTopics = [],
      difficultyLevel = 'Medium',
      sampleQuestions = [],
      preparationTips = [],
    } = req.body;

    if (!name) {
      res.status(400);
      return next(new Error('Company name is required.'));
    }

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existing = await CompanyPrep.findOne({ $or: [{ slug }, { name: new RegExp(`^${name}$`, 'i') }] });
    if (existing) {
      res.status(400);
      return next(new Error(`A preparation module for "${name}" already exists.`));
    }

    const company = await CompanyPrep.create({
      name: name.trim(),
      slug,
      category,
      tagline,
      description,
      rolesOffered,
      hiringProcess,
      keyFocusTopics,
      difficultyLevel,
      sampleQuestions,
      preparationTips,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: `Company preparation module for ${company.name} created successfully.`,
      company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a company preparation category (Admin only)
// @route   PUT /api/companies/:id
// @access  Private/Admin
const updateCompany = async (req, res, next) => {
  try {
    const company = await CompanyPrep.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!company) {
      res.status(404);
      return next(new Error('Company preparation module not found.'));
    }

    res.status(200).json({
      success: true,
      message: 'Company preparation module updated.',
      company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a company preparation category (Admin only)
// @route   DELETE /api/companies/:id
// @access  Private/Admin
const deleteCompany = async (req, res, next) => {
  try {
    const company = await CompanyPrep.findById(req.params.id);
    if (!company) {
      res.status(404);
      return next(new Error('Company preparation module not found.'));
    }

    await CompanyPrep.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success: true,
      message: `${company.name} module deleted.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCompanies,
  getCompanyBySlug,
  createCompany,
  updateCompany,
  deleteCompany,
};
