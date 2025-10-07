const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetType: {
    type: String,
    enum: ['promise', 'comment'],
    required: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'targetType'
  },
  voteType: {
    type: String,
    enum: ['fulfilled', 'broken', 'uncertain', 'up', 'down'],
    required: true
  },
  previousVote: {
    type: String,
    enum: ['fulfilled', 'broken', 'uncertain', 'up', 'down']
  },
  weight: {
    type: Number,
    default: 1,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Compound index to ensure one vote per user per target
voteSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });

// Index for efficient queries
voteSchema.index({ targetType: 1, targetId: 1 });
voteSchema.index({ user: 1, createdAt: -1 });

// Pre-save middleware to handle vote changes
voteSchema.pre('save', async function(next) {
  if (this.isNew) {
    // New vote - increment the appropriate counter
    await this.updateTargetVoteCount(1);
  } else if (this.isModified('voteType') && this.previousVote) {
    // Vote change - decrement old vote and increment new vote
    await this.updateTargetVoteCount(-1, this.previousVote);
    await this.updateTargetVoteCount(1);
  }
  next();
});

// Pre-remove middleware to decrement vote count
voteSchema.pre('remove', async function(next) {
  await this.updateTargetVoteCount(-1);
  next();
});

// Method to update target vote count
voteSchema.methods.updateTargetVoteCount = async function(delta, voteType = this.voteType) {
  const Model = mongoose.model(this.targetType === 'promise' ? 'Promise' : 'Comment');

  if (this.targetType === 'promise') {
    // For promises, update the votes object
    const updateField = `votes.${voteType}`;
    await Model.findByIdAndUpdate(this.targetId, {
      $inc: { [updateField]: delta }
    });
  } else {
    // For comments, update up/down votes
    const updateField = voteType === 'up' ? 'votes.up' : 'votes.down';
    await Model.findByIdAndUpdate(this.targetId, {
      $inc: { [updateField]: delta }
    });
  }
};

// Static method to get vote statistics
voteSchema.statics.getVoteStats = function(targetType, targetId) {
  return this.aggregate([
    {
      $match: {
        targetType: targetType,
        targetId: mongoose.Types.ObjectId(targetId),
        isActive: true
      }
    },
    {
      $group: {
        _id: '$voteType',
        count: { $sum: 1 },
        totalWeight: { $sum: '$weight' }
      }
    }
  ]);
};

// Static method to check if user has voted
voteSchema.statics.hasUserVoted = function(userId, targetType, targetId, voteType = null) {
  const query = {
    user: userId,
    targetType: targetType,
    targetId: targetId,
    isActive: true
  };

  if (voteType) {
    query.voteType = voteType;
  }

  return this.findOne(query);
};

module.exports = mongoose.model('Vote', voteSchema);