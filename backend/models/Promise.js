const mongoose = require('mongoose');

const promiseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Promise title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Promise description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international'],
      message: 'Please select a valid category'
    }
  },
  dateMade: {
    type: Date,
    required: [true, 'Date made is required']
  },
  deadline: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value >= this.dateMade;
      },
      message: 'Deadline must be after the date the promise was made'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'fulfilled', 'partially-fulfilled', 'broken', 'cancelled'],
    default: 'pending'
  },
  sources: [{
    url: {
      type: String,
      required: true,
      match: [/^https?:\/\/.+/, 'Please enter a valid URL']
    },
    title: String,
    date: Date
  }],
  evidence: [{
    type: {
      type: String,
      enum: ['document', 'image', 'video', 'link'],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    description: String,
    date: {
      type: Date,
      default: Date.now
    },
    verified: {
      type: Boolean,
      default: false
    }
  }],
  verificationStatus: {
    type: String,
    enum: ['unverified', 'verified', 'disputed'],
    default: 'unverified'
  },
  verificationScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  votes: {
    fulfilled: { type: Number, default: 0 },
    broken: { type: Number, default: 0 },
    uncertain: { type: Number, default: 0 }
  },
  tags: [String],
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  relatedPromises: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promise'
  }],
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  viewCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
promiseSchema.index({ category: 1, status: 1 });
promiseSchema.index({ dateMade: -1 });
promiseSchema.index({ deadline: 1 });
promiseSchema.index({ verificationScore: -1 });
promiseSchema.index({ title: 'text', description: 'text' }); // Text search

// Virtual for total votes
promiseSchema.virtual('totalVotes').get(function() {
  return this.votes.fulfilled + this.votes.broken + this.votes.uncertain;
});

// Virtual for days since promise made
promiseSchema.virtual('daysSinceMade').get(function() {
  return Math.floor((Date.now() - this.dateMade) / (1000 * 60 * 60 * 24));
});

// Virtual for days until deadline
promiseSchema.virtual('daysUntilDeadline').get(function() {
  if (!this.deadline) return null;
  return Math.floor((this.deadline - Date.now()) / (1000 * 60 * 60 * 24));
});

// Ensure virtual fields are serialized
promiseSchema.set('toJSON', { virtuals: true });
promiseSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Promise', promiseSchema);