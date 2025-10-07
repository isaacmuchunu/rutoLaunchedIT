const express = require('express');
const { body, validationResult } = require('express-validator');
const Subscription = require('../models/Subscription');
const PromiseModel = require('../models/Promise');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const subscriptionValidation = [
  body('type').isIn(['promise', 'category', 'user', 'general']).withMessage('Invalid subscription type'),
  body('targetId').optional().isMongoId().withMessage('Invalid target ID'),
  body('frequency').optional().isIn(['immediate', 'daily', 'weekly', 'monthly']).withMessage('Invalid frequency'),
  body('notificationTypes').optional().isArray().withMessage('Notification types must be an array')
];

// @route   GET /api/subscriptions
// @desc    Get user subscriptions
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const subscriptions = await Subscription.getUserSubscriptions(req.user._id);

    res.json({
      success: true,
      data: subscriptions
    });
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/subscriptions
// @desc    Create new subscription
// @access  Private
router.post('/', protect, subscriptionValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { type, targetId, frequency, notificationTypes } = req.body;

    // Validate target exists
    if (type !== 'general') {
      let targetExists = false;

      switch (type) {
        case 'promise':
          targetExists = await PromiseModel.findById(targetId);
          break;
        case 'category':
          // Categories are predefined, so just check if it's valid
          targetExists = ['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international'].includes(targetId);
          break;
        case 'user':
          targetExists = await User.findById(targetId);
          break;
      }

      if (!targetExists) {
        return res.status(404).json({
          success: false,
          error: `${type} not found`
        });
      }
    }

    // Check if subscription already exists
    const existingSubscription = await Subscription.isSubscribed(req.user._id, type, targetId);
    if (existingSubscription) {
      return res.status(400).json({
        success: false,
        error: 'Already subscribed to this target'
      });
    }

    const subscription = await Subscription.subscribe(req.user._id, type, targetId, {
      frequency: frequency || 'immediate',
      notificationTypes: notificationTypes || []
    });

    await subscription.populate('targetId', type === 'promise' ? 'title' : type === 'user' ? 'username' : '');

    res.status(201).json({
      success: true,
      data: subscription
    });
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/subscriptions/:id
// @desc    Update subscription
// @access  Private
router.put('/:id', protect, [
  body('frequency').optional().isIn(['immediate', 'daily', 'weekly', 'monthly']),
  body('notificationTypes').optional().isArray(),
  body('isActive').optional().isBoolean()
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

    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        error: 'Subscription not found'
      });
    }

    const { frequency, notificationTypes, isActive } = req.body;

    if (frequency !== undefined) subscription.frequency = frequency;
    if (notificationTypes !== undefined) subscription.notificationTypes = notificationTypes;
    if (isActive !== undefined) subscription.isActive = isActive;

    await subscription.save();
    await subscription.populate('targetId', subscription.type === 'promise' ? 'title' : subscription.type === 'user' ? 'username' : '');

    res.json({
      success: true,
      data: subscription
    });
  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/subscriptions/:id
// @desc    Delete subscription
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        error: 'Subscription not found'
      });
    }

    await Subscription.unsubscribe(req.user._id, subscription.type, subscription.targetId);

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/subscriptions/check
// @desc    Check subscription status
// @access  Private
router.post('/check', protect, [
  body('type').isIn(['promise', 'category', 'user', 'general']),
  body('targetId').optional().isMongoId()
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

    const { type, targetId } = req.body;

    const isSubscribed = await Subscription.isSubscribed(req.user._id, type, targetId);

    res.json({
      success: true,
      data: {
        isSubscribed: !!isSubscribed,
        subscription: isSubscribed
      }
    });
  } catch (error) {
    console.error('Check subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/subscriptions/suggestions
// @desc    Get subscription suggestions
// @access  Private
router.get('/suggestions', protect, async (req, res) => {
  try {
    // Get popular promises that user hasn't subscribed to
    const userSubscriptions = await Subscription.find({
      user: req.user._id,
      type: 'promise',
      isActive: true
    }).select('targetId');

    const subscribedPromiseIds = userSubscriptions.map(sub => sub.targetId);

    const suggestions = await PromiseModel.find({
      _id: { $nin: subscribedPromiseIds },
      isActive: true,
      viewCount: { $gte: 10 } // Only suggest popular promises
    })
    .sort({ viewCount: -1, createdAt: -1 })
    .limit(5)
    .select('title description category');

    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error('Get subscription suggestions error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;