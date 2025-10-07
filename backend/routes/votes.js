const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Vote = require('../models/Vote');
const PromiseModel = require('../models/Promise');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/votes/promises/:id
// @desc    Vote on a promise
// @access  Private
router.post('/promises/:id', protect, [
  body('voteType').isIn(['fulfilled', 'broken', 'uncertain']).withMessage('Invalid vote type')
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
    const promise = await PromiseModel.findById(req.params.id);

    if (!promise || !promise.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Promise not found'
      });
    }

    // Check if user already voted
    const existingVote = await Vote.findOne({
      user: req.user._id,
      targetType: 'promise',
      targetId: req.params.id,
      isActive: true
    });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        // Remove vote if same type
        await existingVote.remove();
        const message = 'Vote removed successfully';
      } else {
        // Change vote type
        existingVote.previousVote = existingVote.voteType;
        existingVote.voteType = voteType;
        await existingVote.save();
        const message = 'Vote updated successfully';
      }
    } else {
      // Create new vote
      await Vote.create({
        user: req.user._id,
        targetType: 'promise',
        targetId: req.params.id,
        voteType
      });
      const message = 'Vote cast successfully';
    }

    // Get updated promise with populated votes
    const updatedPromise = await PromiseModel.findById(req.params.id);

    // Check for vote milestones and create notifications
    await checkVoteMilestones(updatedPromise, req.user);

    res.json({
      success: true,
      message,
      data: {
        votes: updatedPromise.votes,
        totalVotes: updatedPromise.totalVotes
      }
    });
  } catch (error) {
    console.error('Promise vote error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/votes/comments/:id
// @desc    Vote on a comment
// @access  Private
router.post('/comments/:id', protect, [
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
        const message = 'Vote removed successfully';
      } else {
        // Change vote type
        existingVote.previousVote = existingVote.voteType;
        existingVote.voteType = voteType;
        await existingVote.save();
        const message = 'Vote updated successfully';
      }
    } else {
      // Create new vote
      await Vote.create({
        user: req.user._id,
        targetType: 'comment',
        targetId: req.params.id,
        voteType
      });
      const message = 'Vote cast successfully';
    }

    // Get updated comment with populated votes
    const updatedComment = await Comment.findById(req.params.id);

    res.json({
      success: true,
      message,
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

// @route   GET /api/votes/user
// @desc    Get user's votes
// @access  Private
router.get('/user', protect, [
  query('targetType').optional().isIn(['promise', 'comment']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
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

    const {
      targetType,
      page = 1,
      limit = 20
    } = req.query;

    const filter = {
      user: req.user._id,
      isActive: true
    };

    if (targetType) filter.targetType = targetType;

    const skip = (page - 1) * limit;

    const votes = await Vote.find(filter)
      .populate({
        path: 'targetId',
        select: targetType === 'promise' ?
          'title description status category' :
          'content author'
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Vote.countDocuments(filter);

    res.json({
      success: true,
      data: votes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user votes error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/votes/stats/:targetType/:targetId
// @desc    Get voting statistics for a target
// @access  Public
router.get('/stats/:targetType/:targetId', async (req, res) => {
  try {
    const { targetType, targetId } = req.params;

    if (!['promise', 'comment'].includes(targetType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid target type'
      });
    }

    const stats = await Vote.getVoteStats(targetType, targetId);

    // Get user's vote if authenticated
    let userVote = null;
    if (req.user) {
      userVote = await Vote.findOne({
        user: req.user._id,
        targetType,
        targetId,
        isActive: true
      });
    }

    res.json({
      success: true,
      data: {
        stats,
        userVote: userVote ? userVote.voteType : null
      }
    });
  } catch (error) {
    console.error('Get vote stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/votes/:id
// @desc    Remove a vote
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const vote = await Vote.findById(req.params.id);

    if (!vote) {
      return res.status(404).json({
        success: false,
        error: 'Vote not found'
      });
    }

    // Check ownership
    if (vote.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to remove this vote'
      });
    }

    await vote.remove();

    res.json({
      success: true,
      message: 'Vote removed successfully'
    });
  } catch (error) {
    console.error('Remove vote error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Helper function to check vote milestones
async function checkVoteMilestones(promise, user) {
  const totalVotes = promise.totalVotes;

  // Milestones to check
  const milestones = [10, 25, 50, 100, 250, 500, 1000];

  for (const milestone of milestones) {
    if (totalVotes === milestone) {
      // Create notification for promise author
      if (promise.createdBy.toString() !== user._id.toString()) {
        await Notification.createNotification({
          recipient: promise.createdBy,
          type: 'vote_milestone',
          title: `Vote milestone reached!`,
          message: `Your promise "${promise.title}" has reached ${milestone} votes!`,
          relatedPromise: promise._id,
          priority: milestone >= 100 ? 'high' : 'medium'
        });
      }
      break; // Only notify for the first milestone reached
    }
  }

  // Check if promise status might need updating based on votes
  const fulfilledPercentage = (promise.votes.fulfilled / totalVotes) * 100;
  const brokenPercentage = (promise.votes.broken / totalVotes) * 100;

  // If 70%+ consensus on fulfilled and promise is not already fulfilled
  if (totalVotes >= 10 && fulfilledPercentage >= 70 && promise.status !== 'fulfilled') {
    await Notification.createNotification({
      recipient: promise.createdBy,
      type: 'promise_updated',
      title: 'Community consensus reached',
      message: `The community strongly believes your promise "${promise.title}" has been fulfilled (${Math.round(fulfilledPercentage)}% votes). Consider updating the status.`,
      relatedPromise: promise._id,
      priority: 'medium'
    });
  }

  // If 70%+ consensus on broken and promise is not already broken
  if (totalVotes >= 10 && brokenPercentage >= 70 && promise.status !== 'broken') {
    await Notification.createNotification({
      recipient: promise.createdBy,
      type: 'promise_updated',
      title: 'Community consensus reached',
      message: `The community strongly believes your promise "${promise.title}" has been broken (${Math.round(brokenPercentage)}% votes). Consider updating the status.`,
      relatedPromise: promise._id,
      priority: 'medium'
    });
  }
}

module.exports = router;