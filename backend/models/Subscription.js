const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['promise', 'category', 'user', 'general'],
    required: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: function() {
      return this.type !== 'general';
    },
    refPath: 'type'
  },
  frequency: {
    type: String,
    enum: ['immediate', 'daily', 'weekly', 'monthly'],
    default: 'immediate'
  },
  notificationTypes: [{
    type: String,
    enum: [
      'promise_created',
      'promise_updated',
      'promise_fulfilled',
      'promise_broken',
      'comment_added',
      'evidence_added',
      'vote_milestone'
    ]
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastNotified: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure one subscription per user per target
subscriptionSchema.index({ user: 1, type: 1, targetId: 1 }, { unique: true, sparse: true });
subscriptionSchema.index({ type: 1, targetId: 1 });
subscriptionSchema.index({ user: 1, isActive: 1 });

// Virtual for display name
subscriptionSchema.virtual('displayName').get(function() {
  switch (this.type) {
    case 'promise':
      return 'Promise Updates';
    case 'category':
      return `Category: ${this.targetId}`;
    case 'user':
      return 'User Activity';
    case 'general':
      return 'General Updates';
    default:
      return 'Subscription';
  }
});

// Ensure virtual fields are serialized
subscriptionSchema.set('toJSON', { virtuals: true });
subscriptionSchema.set('toObject', { virtuals: true });

// Static method to get user subscriptions
subscriptionSchema.statics.getUserSubscriptions = function(userId, type = null) {
  const query = { user: userId, isActive: true };
  if (type) query.type = type;

  return this.find(query).populate('targetId', 'title name username');
};

// Static method to check if user is subscribed
subscriptionSchema.statics.isSubscribed = function(userId, type, targetId) {
  return this.findOne({
    user: userId,
    type: type,
    targetId: targetId,
    isActive: true
  });
};

// Static method to subscribe user
subscriptionSchema.statics.subscribe = async function(userId, type, targetId, options = {}) {
  const subscription = await this.findOneAndUpdate(
    { user: userId, type: type, targetId: targetId },
    {
      ...options,
      isActive: true,
      lastNotified: options.lastNotified || new Date()
    },
    { upsert: true, new: true }
  );

  return subscription;
};

// Static method to unsubscribe user
subscriptionSchema.statics.unsubscribe = function(userId, type, targetId) {
  return this.findOneAndUpdate(
    { user: userId, type: type, targetId: targetId },
    { isActive: false },
    { new: true }
  );
};

// Method to should notify based on frequency
subscriptionSchema.methods.shouldNotify = function() {
  if (!this.lastNotified) return true;

  const now = new Date();
  const timeDiff = now - this.lastNotified;

  switch (this.frequency) {
    case 'immediate':
      return true;
    case 'daily':
      return timeDiff >= 24 * 60 * 60 * 1000; // 24 hours
    case 'weekly':
      return timeDiff >= 7 * 24 * 60 * 60 * 1000; // 7 days
    case 'monthly':
      return timeDiff >= 30 * 24 * 60 * 60 * 1000; // 30 days
    default:
      return false;
  }
};

module.exports = mongoose.model('Subscription', subscriptionSchema);