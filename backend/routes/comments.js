const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Comment = require('../models/Comment');
const PromiseModel = require('../models/Promise');
const Vote = require('../models/Vote');
const Notification = require('../models/Notification');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const commentValidation = [
  body('content')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters'),
  body('promise')
    .isMongoId()
    .withMessage('Invalid promise ID'),
  body('parentComment')
    .optional()
    .isMongoId()
    .withMessage('Invalid parent comment ID')
];

// @route   GET /api/comments
// @desc    Get comments with filtering and pagination
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      promise,
      author,
      parentComment,
      moderationStatus,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = { isActive: true };
    if (promise) filter.promise = promise;
    if (author) filter.author = author;
    if (parentComment) filter.parentComment = parentComment;
    if (moderationStatus) filter.moderationStatus = moderationStatus;

    // Build sort
    const sort = {};
    if (sortBy === 'votes') {
      sort.totalVotes = sortOrder === 'desc' ? -1 : 1;
    } else {
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query
    const comments = await Comment.find(filter)
      .populate('author', 'username profile.firstName profile.lastName role')
      .populate('promise', 'title')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Comment.countDocuments(filter);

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
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/comments/:id
// @desc    Get single comment with replies
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const comment = await Comment.getThread(req.params.id);

    if (!comment || !comment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    res.json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('Get comment error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid comment ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/comments
// @desc    Create new comment
// @access  Private
router.post('/', protect, commentValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { content, promise, parentComment } = req.body;

    // Verify promise exists
    const promiseExists = await PromiseModel.findById(promise);
    if (!promiseExists || !promiseExists.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Promise not found'
      });
    }

    // If replying to a comment, verify it exists
    if (parentComment) {
      const parentExists = await Comment.findById(parentComment);
      if (!parentExists || !parentExists.isActive) {
        return res.status(404).json({
          success: false,
          error: 'Parent comment not found'
        });
      }
    }

    const comment = await Comment.create({
      content,
      promise,
      author: req.user._id,
      parentComment: parentComment || null
    });

    await comment.populate('author', 'username profile.firstName profile.lastName role');
    await comment.populate('promise', 'title');

    // Index comment in Elasticsearch
    const elasticsearch = require('../services/elasticsearch');
    await elasticsearch.indexComment(comment);

    // Create notification for promise author if different from commenter
    if (promiseExists.createdBy.toString() !== req.user._id.toString()) {
      await Notification.createNotification({
        recipient: promiseExists.createdBy,
        type: parentComment ? 'comment_replied' : 'comment_added',
        title: parentComment ? 'New reply to your promise' : 'New comment on your promise',
        message: `${req.user.username} commented on "${promiseExists.title}"`,
        relatedPromise: promise,
        relatedComment: comment._id
      });
    }

    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/comments/:id
// @desc    Update comment
// @access  Private
router.put('/:id', protect, [
  body('content')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters')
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

    const comment = await Comment.findById(req.params.id);

    if (!comment || !comment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    // Check permissions
    if (comment.author.toString() !== req.user._id.toString() &&
        !['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this comment'
      });
    }

    comment.content = req.body.content;
    comment.isEdited = true;
    comment.editedAt = new Date();
    await comment.save();

    await comment.populate('author', 'username profile.firstName profile.lastName role');

    // Update in Elasticsearch
    const elasticsearch = require('../services/elasticsearch');
    await elasticsearch.updateDocument('comments', comment._id, {
      content: comment.content
    });

    res.json({
      success: true,
      data: comment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid comment ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/comments/:id
// @desc    Delete comment (soft delete)
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment || !comment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    // Check permissions
    if (comment.author.toString() !== req.user._id.toString() &&
        !['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this comment'
      });
    }

    await Comment.findByIdAndUpdate(req.params.id, { isActive: false });

    // Remove from Elasticsearch
    const elasticsearch = require('../services/elasticsearch');
    await elasticsearch.deleteDocument('comments', req.params.id);

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid comment ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/comments/:id/vote
// @desc    Vote on comment
// @access  Private
router.post('/:id/vote', protect, [
  body('voteType').isIn(['up', 'down']).withMessage('Vote type must be up or down')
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

    const { voteType } = req.body;
    const comment = await Comment.findById(req.params.id);

    if (!comment || !comment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    // Check if user already voted
    const existingVote = await Vote.findOne({
      user: req.user._id,
      targetType: 'comment',
      targetId: req.params.id,
      isActive: true
    });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        // Remove vote if same type
        await existingVote.remove();
      } else {
        // Change vote type
        existingVote.previousVote = existingVote.voteType;
        existingVote.voteType = voteType;
        await existingVote.save();
      }
    } else {
      // Create new vote
      await Vote.create({
        user: req.user._id,
        targetType: 'comment',
        targetId: req.params.id,
        voteType
      });
    }

    // Get updated comment with populated votes
    const updatedComment = await Comment.findById(req.params.id);

    res.json({
      success: true,
      data: {
        votes: updatedComment.votes,
        totalVotes: updatedComment.totalVotes
      }
    });
  } catch (error) {
    console.error('Comment vote error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/comments/:id/moderate
// @desc    Moderate comment (admin only)
// @access  Private (Admin)
router.post('/:id/moderate', protect, authorize('admin'), [
  body('action').isIn(['approve', 'reject']).withMessage('Action must be approve or reject'),
  body('reason').optional().isLength({ max: 500 })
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

module.exports = router;