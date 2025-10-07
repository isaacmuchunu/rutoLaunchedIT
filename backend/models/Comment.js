const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  promise: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promise',
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  votes: {
    up: { type: Number, default: 0 },
    down: { type: Number, default: 0 }
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  moderationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  moderatedAt: Date,
  moderationReason: String
}, {
  timestamps: true
});

// Indexes for better query performance
commentSchema.index({ promise: 1, createdAt: -1 });
commentSchema.index({ author: 1 });
commentSchema.index({ parentComment: 1 });

// Virtual for total votes
commentSchema.virtual('totalVotes').get(function() {
  return this.votes.up - this.votes.down;
});

// Virtual for vote score
commentSchema.virtual('voteScore').get(function() {
  const total = this.votes.up + this.votes.down;
  return total > 0 ? (this.votes.up / total) * 100 : 0;
});

// Ensure virtual fields are serialized
commentSchema.set('toJSON', { virtuals: true });
commentSchema.set('toObject', { virtuals: true });

// Pre-save middleware to update parent comment's replies
commentSchema.pre('save', async function(next) {
  if (this.isNew && this.parentComment) {
    await mongoose.model('Comment').findByIdAndUpdate(
      this.parentComment,
      { $push: { replies: this._id } }
    );
  }
  next();
});

// Static method to get comment thread
commentSchema.statics.getThread = function(commentId, depth = 0, maxDepth = 3) {
  return this.findById(commentId)
    .populate('author', 'username profile.firstName profile.lastName role')
    .populate({
      path: 'replies',
      populate: {
        path: 'author',
        select: 'username profile.firstName profile.lastName role'
      }
    })
    .then(comment => {
      if (!comment || depth >= maxDepth) return comment;
      return Promise.all(comment.replies.map(reply =>
        this.getThread(reply._id, depth + 1, maxDepth)
      )).then(replies => {
        comment.replies = replies;
        return comment;
      });
    });
};

module.exports = mongoose.model('Comment', commentSchema);