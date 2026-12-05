const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure destination directory exists
const uploadDir = path.join(__dirname, '../uploads/resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage engine configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${req.user._id}-${Date.now()}${ext}`;
    cb(null, `resume-${uniqueSuffix}`);
  },
});

// File filter to restrict uploads to PDF only
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['application/pdf'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimeTypes.includes(file.mimetype) && ext === '.pdf') {
    cb(null, true);
  } else {
    const error = new Error('Only PDF resume files (.pdf) are allowed!');
    error.errorCode = 'INVALID_FILE_TYPE';
    cb(error, false);
  }
};

// Multer upload instance (5MB maximum size)
const uploadResume = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter,
});

module.exports = { uploadResume };
