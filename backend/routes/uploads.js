const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
const evidenceDir = path.join(uploadsDir, 'evidence');
const avatarsDir = path.join(uploadsDir, 'avatars');

[uploadsDir, evidenceDir, avatarsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (req.route.path.includes('/evidence')) {
      cb(null, evidenceDir);
    } else if (req.route.path.includes('/avatar')) {
      cb(null, avatarsDir);
    } else {
      cb(null, uploadsDir);
    }
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const basename = path.basename(file.originalname, extension);
    cb(null, `${basename}-${uniqueSuffix}${extension}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    evidence: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'video/mp4', 'video/avi', 'video/mov'],
    avatar: ['image/jpeg', 'image/png', 'image/gif']
  };

  const routeType = req.route.path.includes('/evidence') ? 'evidence' : 'avatar';
  const allowed = allowedTypes[routeType] || allowedTypes.evidence;

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed types: ${allowed.join(', ')}`), false);
  }
};

// Upload middleware
const uploadEvidence = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB for evidence files
  }
});

const uploadAvatar = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB for avatars
  }
});

// @route   POST /api/uploads/evidence
// @desc    Upload evidence file
// @access  Private
router.post('/evidence', protect, uploadEvidence.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/evidence/${req.file.filename}`,
      path: req.file.path
    };

    res.json({
      success: true,
      data: fileInfo
    });
  } catch (error) {
    console.error('Evidence upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during file upload'
    });
  }
});

// @route   POST /api/uploads/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', protect, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No avatar uploaded'
      });
    }

    // Update user profile with avatar
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, {
      'profile.avatar': `/uploads/avatars/${req.file.filename}`
    });

    res.json({
      success: true,
      data: {
        filename: req.file.filename,
        url: `/uploads/avatars/${req.file.filename}`
      }
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during avatar upload'
    });
  }
});

// @route   DELETE /api/uploads/files/:filename
// @desc    Delete uploaded file
// @access  Private
router.delete('/files/:filename', protect, async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    // Check if user owns the file or is admin
    // This is a simplified check - in production, you'd want more robust ownership validation
    if (req.user.role !== 'admin') {
      // Additional ownership checks would go here
    }

    // Delete file
    fs.unlinkSync(filePath);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('File deletion error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during file deletion'
    });
  }
});

// @route   GET /api/uploads/files/:filename
// @desc    Get uploaded file info
// @access  Public (for evidence files)
router.get('/files/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    const stats = fs.statSync(filePath);
    const fileInfo = {
      filename,
      size: stats.size,
      modified: stats.mtime,
      url: `/uploads/${filename}`
    };

    res.json({
      success: true,
      data: fileInfo
    });
  } catch (error) {
    console.error('File info error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Serve static files
router.use('/evidence', express.static(evidenceDir));
router.use('/avatars', express.static(avatarsDir));

module.exports = router;