const PromiseModel = require('../models/Promise');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Get admin dashboard statistics
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalPromises,
      pendingPromises,
      totalComments,
      pendingComments,
      totalUsers,
      activeUsers,
      recentPromises,
      recentComments,
      recentUsers,
      commentStats,
      promiseStats
    ] = await Promise.all([
      PromiseModel.countDocuments({}),
      PromiseModel.countDocuments({ verificationStatus: 'unverified', isActive: true }),
      Comment.countDocuments({}),
      Comment.countDocuments({ moderationStatus: 'pending', isActive: true }),
      User.countDocuments({}),
      User.countDocuments({ isActive: true }),
      PromiseModel.find({ isActive: true })
        .populate('createdBy', 'username')
        .sort({ createdAt: -1 })
        .limit(5),
      Comment.find({ isActive: true })
        .populate('author', 'username')
        .populate('promise', 'title')
        .sort({ createdAt: -1 })
        .limit(5),
      User.find({ isActive: true })
        .select('username email role createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
      Comment.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$moderationStatus', count: { $sum: 1 } } }
      ]),
      PromiseModel.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$verificationStatus', count: { $sum: 1 } } }
      ])
    ]);

    const commentStatsObj = commentStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    const promiseStatsObj = promiseStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          activeUsers,
          totalPromises,
          pendingPromises,
          totalComments,
          pendingComments
        },
        recent: {
          promises: recentPromises,
          comments: recentComments,
          users: recentUsers
        },
        moderation: {
          commentStats: commentStatsObj,
          promiseStats: promiseStatsObj
        }
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Moderate a promise
// @access  Private/Admin
const moderatePromise = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const promise = await PromiseModel.findById(id);
    if (!promise) {
      return res.status(404).json({
        success: false,
        message: 'Promise not found'
      });
    }

    if (action === 'verified') {
      promise.verificationStatus = 'verified';
    } else if (action === 'disputed') {
      promise.verificationStatus = 'disputed';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action'
      });
    }

    await promise.save();

    // Create notification for user
    await Notification.create({
      user: promise.createdBy,
      type: 'promise_moderated',
      title: `Promise ${action}`,
      message: `Your promise "${promise.title}" has been ${action}.`,
      data: { promiseId: promise._id }
    });

    res.json({
      success: true,
      message: `Promise ${action} successfully`
    });
  } catch (error) {
    console.error('Moderate promise error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Moderate a comment
// @access  Private/Admin
const moderateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    if (action === 'approve') {
      comment.moderationStatus = 'approved';
    } else if (action === 'reject') {
      comment.moderationStatus = 'rejected';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action'
      });
    }

    await comment.save();

    // Create notification for user
    await Notification.create({
      user: comment.author,
      type: 'comment_moderated',
      title: `Comment ${action}d`,
      message: `Your comment has been ${action}d.`,
      data: { commentId: comment._id }
    });

    res.json({
      success: true,
      message: `Comment ${action}d successfully`
    });
  } catch (error) {
    console.error('Moderate comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments({});

    res.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update user role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const user = await User.findByIdAndUpdate(id, { role }, { new: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete user
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getDashboardStats,
  moderatePromise,
  moderateComment,
  getUsers,
  updateUserRole,
  deleteUser
};