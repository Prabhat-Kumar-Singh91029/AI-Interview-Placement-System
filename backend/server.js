const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Enable Cross-Origin Resource Sharing (CORS)
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads for resumes
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Interview & Placement Preparation API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

// Import and register route files
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const questionRoutes = require('./routes/questionRoutes');
const practiceRoutes = require('./routes/practiceRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const aiRoutes = require('./routes/aiRoutes');
const performanceRoutes = require('./routes/performanceRoutes');
const recommendRoutes = require('./routes/recommendRoutes');
const adminRoutes = require('./routes/adminRoutes');
const codingRoutes = require('./routes/codingRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const skillGapRoutes = require('./routes/skillGapRoutes');
const companyRoutes = require('./routes/companyRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/practice', practiceRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/recommendations', recommendRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/skills', skillGapRoutes);
app.use('/api/companies', companyRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[Server]: Running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`[API Base]: http://localhost:${PORT}/api`);
});
