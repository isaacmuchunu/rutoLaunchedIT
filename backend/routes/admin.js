const express = require('express');
const { query, body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats,
  moderatePromise,
  moderateComment,
  getUsers,
  updateUserRole,
  deleteUser
} = require('../controllers/adminController');

const router = express.Router();

// All routes in this file require admin access
router.use(protect, authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/dashboard', getDashboardStats);

// @route   PATCH /api/admin/promises/:id/moderate
// @desc    Moderate a promise
// @access  Private/Admin
router.patch('/promises/:id/moderate', moderatePromise);

// @route   PATCH /api/admin/comments/:id/moderate
// @desc    Moderate a comment
// @access  Private/Admin
router.patch('/comments/:id/moderate', moderateComment);

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', getUsers);

// @route   PUT /api/admin/users/:id/role
// @desc    Update user role
// @access  Private/Admin
router.put('/users/:id/role', updateUserRole);

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Private/Admin
router.delete('/users/:id', deleteUser);

// @route   GET /api/admin/promises/pending
// @desc    Get promises pending verification
// @access  Private/Admin
router.get('/promises/pending', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
], async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const promises = await PromiseModel.find({
      verificationStatus: 'unverified',
      isActive: true
    })
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await PromiseModel.countDocuments({
      verificationStatus: 'unverified',
      isActive: true
    });

    res.json({
      success: true,
      data: promises,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get pending promises error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/admin/promises/:id/verify
// @desc    Verify or dispute a promise
// @access  Private/Admin
router.put('/promises/:id/verify', [
  body('verificationStatus').isIn(['verified', 'disputed']).withMessage('Invalid verification status'),
  body('verificationScore').optional().isInt({ min: 0, max: 100 }),
  body('moderationNote').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { verificationStatus, verificationScore, moderationNote } = req.body;

    const promise = await PromiseModel.findById(req.params.id);

    if (!promise || !promise.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Promise not found'
      });
    }

    promise.verificationStatus = verificationStatus;
    if (verificationScore !== undefined) promise.verificationScore = verificationScore;

    // Update in Elasticsearch
    const elasticsearch = require('../services/elasticsearch');
    await elasticsearch.updateDocument('promises', promise._id, {
      verificationStatus: promise.verificationStatus,
      verificationScore: promise.verificationScore
    });

    await promise.save();

    // Create notification for promise creator
    await Notification.createNotification({
      recipient: promise.createdBy,
      type: 'moderation_action',
      title: `Promise ${verificationStatus}`,
      message: `Your promise "${promise.title}" has been ${verificationStatus} by an administrator.`,
      relatedPromise: promise._id,
      data: { moderationNote }
    });

    res.json({
      success: true,
      data: promise
    });
  } catch (error) {
    console.error('Verify promise error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/admin/comments/pending
// @desc    Get comments pending moderation
// @access  Private/Admin
router.get('/comments/pending', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
], async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({
      moderationStatus: 'pending',
      isActive: true
    })
      .populate('author', 'username email')
      .populate('promise', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Comment.countDocuments({
      moderationStatus: 'pending',
      isActive: true
    });

    res.json({
      success: true,
      data: comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get pending comments error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/admin/comments/:id/moderate
// @desc    Moderate a comment
// @access  Private/Admin
router.put('/comments/:id/moderate', [
  body('action').isIn(['approve', 'reject']).withMessage('Action must be approve or reject'),
  body('reason').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { action, reason } = req.body;

    const comment = await Comment.findById(req.params.id);

    if (!comment || !comment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    comment.moderationStatus = action === 'approve' ? 'approved' : 'rejected';
    comment.moderatedBy = req.user._id;
    comment.moderatedAt = new Date();
    if (reason) comment.moderationReason = reason;

    await comment.save();

    // Update in Elasticsearch
    const elasticsearch = require('../services/elasticsearch');
    await elasticsearch.updateDocument('comments', comment._id, {
      moderationStatus: comment.moderationStatus
    });

    // Create notification for comment author
    await Notification.createNotification({
      recipient: comment.author,
      type: 'moderation_action',
      title: `Comment ${comment.moderationStatus}`,
      message: `Your comment has been ${comment.moderationStatus} by an administrator.`,
      relatedComment: comment._id,
      data: { reason }
    });

    res.json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('Moderate comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/admin/content/:type/:id
// @desc    Delete content (promise or comment)
// @access  Private/Admin
router.delete('/content/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;

    if (!['promise', 'comment'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid content type'
      });
    }

    const Model = type === 'promise' ? PromiseModel : Comment;
    const content = await Model.findById(id);

    if (!content) {
      return res.status(404).json({
        success: false,
        error: `${type} not found`
      });
    }

    // Soft delete
    content.isActive = false;
    await content.save();

    // Remove from Elasticsearch
    const elasticsearch = require('../services/elasticsearch');
    await elasticsearch.deleteDocument(type === 'promise' ? 'promises' : 'comments', id);

    // Create notification
    const recipient = type === 'promise' ? content.createdBy : content.author;
    await Notification.createNotification({
      recipient,
      type: 'moderation_action',
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} removed`,
      message: `Your ${type} has been removed by an administrator.`,
      relatedPromise: type === 'promise' ? content._id : undefined,
      relatedComment: type === 'comment' ? content._id : undefined
    });

    res.json({
      success: true,
      message: `${type} deleted successfully`
    });
  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/admin/reports/user-activity
// @desc    Get user activity reports
// @access  Private/Admin
router.get('/reports/user-activity', [
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
], async (req, res) => {
  try {
    const { startDate, endDate, limit = 50 } = req.query;

    const matchConditions = {};
    if (startDate || endDate) {
      matchConditions.createdAt = {};
      if (startDate) matchConditions.createdAt.$gte = new Date(startDate);
      if (endDate) matchConditions.createdAt.$lte = new Date(endDate);
    }

    const userActivity = await User.aggregate([
      { $match: { ...matchConditions, isActive: true } },
      {
        $lookup: {
          from: 'promises',
          localField: '_id',
          foreignField: 'createdBy',
          as: 'promises'
        }
      },
      {
        $lookup: {
          from: 'comments',
          localField: '_id',
          foreignField: 'author',
          as: 'comments'
        }
      },
      {
        $lookup: {
          from: 'votes',
          localField: '_id',
          foreignField: 'user',
          as: 'votes'
        }
      },
      {
        $project: {
          username: 1,
          email: 1,
          role: 1,
          createdAt: 1,
          lastLogin: 1,
          promiseCount: { $size: '$promises' },
          commentCount: { $size: '$comments' },
          voteCount: { $size: '$votes' },
          totalActivity: {
            $add: [
              { $size: '$promises' },
              { $size: '$comments' },
              { $size: '$votes' }
            ]
          }
        }
      },
      { $sort: { totalActivity: -1 } },
      { $limit: limit }
    ]);

    res.json({
      success: true,
      data: userActivity
    });
  } catch (error) {
    console.error('Get user activity report error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/admin/reports/content-stats
// @desc    Get content statistics
// @access  Private/Admin
router.get('/reports/content-stats', async (req, res) => {
  try {
    const [
      promiseStats,
      commentStats,
      categoryStats,
      statusStats,
      dailyActivity
    ] = await Promise.all([
      PromiseModel.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: { $sum: { $cond: ['$isActive', 1, 0] } },
            verified: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'verified'] }, 1, 0] } },
            disputed: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'disputed'] }, 1, 0] } }
          }
        }
      ]),
      Comment.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: { $sum: { $cond: ['$isActive', 1, 0] } },
            approved: { $sum: { $cond: [{ $eq: ['$moderationStatus', 'approved'] }, 1, 0] } },
            rejected: { $sum: { $cond: [{ $eq: ['$moderationStatus', 'rejected'] }, 1, 0] } }
          }
        }
      ]),
      PromiseModel.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      PromiseModel.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      PromiseModel.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
            },
            promises: { $sum: 1 }
          }
        },
        { $sort: { '_id': 1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        promises: promiseStats[0] || {},
        comments: commentStats[0] || {},
        categories: categoryStats,
        statuses: statusStats,
        dailyActivity
      }
    });
  } catch (error) {
    console.error('Get content stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;