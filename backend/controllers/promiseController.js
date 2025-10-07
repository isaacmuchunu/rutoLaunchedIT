const { validationResult } = require('express-validator');
const PromiseModel = require('../models/Promise');
const User = require('../models/User');

// @desc    Get all promises with advanced search and pagination
// @route   GET /api/promises
// @access  Public
const getPromises = async (req, res) => {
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
      page = 1,
      limit = 20,
      category,
      status,
      priority,
      verificationStatus,
      search,
      dateFrom,
      dateTo,
      deadlineFrom,
      deadlineTo,
      minScore,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      useElastic = true
    } = req.query;

    let promises, total, aggregations;

    if (useElastic && search) {
      // Use Elasticsearch for search queries
      const elasticsearch = require('../services/elasticsearch');
      const filters = {
        category,
        status,
        priority,
        verificationStatus,
        dateFrom,
        dateTo,
        deadlineFrom,
        deadlineTo,
        minScore,
        sortBy,
        sortOrder
      };

      const results = await elasticsearch.searchPromises(search, filters, { page, limit });
      promises = results.hits;
      total = results.total;
      aggregations = results.aggregations;

      // Populate user data for frontend compatibility
      const userIds = [...new Set(promises.map(p => p.createdBy))];
      const users = await User.find({ _id: { $in: userIds } })
        .select('username profile.firstName profile.lastName');

      const userMap = users.reduce((map, user) => {
        map[user._id] = user;
        return map;
      }, {});

      promises = promises.map(promise => ({
        ...promise,
        createdBy: userMap[promise.createdBy] || { username: 'Unknown' }
      }));
    } else {
      // Fallback to MongoDB search
      const filter = { isActive: true };

      if (category) filter.category = category;
      if (status) filter.status = status;
      if (priority) filter.priority = priority;
      if (verificationStatus) filter.verificationStatus = verificationStatus;
      if (minScore !== undefined) filter.verificationScore = { $gte: minScore };

      // Date filters
      if (dateFrom || dateTo) {
        filter.dateMade = {};
        if (dateFrom) filter.dateMade.$gte = new Date(dateFrom);
        if (dateTo) filter.dateMade.$lte = new Date(dateTo);
      }

      if (deadlineFrom || deadlineTo) {
        filter.deadline = {};
        if (deadlineFrom) filter.deadline.$gte = new Date(deadlineFrom);
        if (deadlineTo) filter.deadline.$lte = new Date(deadlineTo);
      }

      if (search) {
        filter.$text = { $search: search };
      }

      // Build sort object
      const sort = {};
      if (sortBy === 'relevance' && search) {
        sort.score = { $meta: 'textScore' };
      } else {
        const sortField = sortBy === 'relevance' ? 'createdAt' : sortBy;
        sort[sortField] = sortOrder === 'desc' ? -1 : 1;
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Execute query
      promises = await PromiseModel.find(filter)
        .populate('createdBy', 'username profile.firstName profile.lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean();

      total = await PromiseModel.countDocuments(filter);
    }

    res.json({
      success: true,
      data: promises,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      aggregations,
      searchUsed: useElastic && search
    });
  } catch (error) {
    console.error('Get promises error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// @desc    Get single promise
// @route   GET /api/promises/:id
// @access  Public
const getPromise = async (req, res) => {
  try {
    const promise = await PromiseModel.findById(req.params.id)
      .populate('createdBy', 'username profile.firstName profile.lastName')
      .populate('updatedBy', 'username profile.firstName profile.lastName')
      .populate('comments');

    if (!promise || !promise.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Promise not found'
      });
    }

    // Increment view count
    await PromiseModel.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

    res.json({
      success: true,
      data: promise
    });
  } catch (error) {
    console.error('Get promise error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid promise ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// @desc    Create new promise
// @route   POST /api/promises
// @access  Private
const createPromise = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const promiseData = {
      ...req.body,
      createdBy: req.user._id
    };

    const promise = await PromiseModel.create(promiseData);

    await promise.populate('createdBy', 'username profile.firstName profile.lastName');

    res.status(201).json({
      success: true,
      data: promise
    });
  } catch (error) {
    console.error('Create promise error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// @desc    Update promise
// @route   PUT /api/promises/:id
// @access  Private
const updatePromise = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    let promise = await PromiseModel.findById(req.params.id);

    if (!promise || !promise.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Promise not found'
      });
    }

    // Check permissions
    if (promise.createdBy.toString() !== req.user._id.toString() &&
        !['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this promise'
      });
    }

    const updateData = {
      ...req.body,
      updatedBy: req.user._id
    };

    promise = await PromiseModel.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('createdBy', 'username profile.firstName profile.lastName')
      .populate('updatedBy', 'username profile.firstName profile.lastName');

    res.json({
      success: true,
      data: promise
    });
  } catch (error) {
    console.error('Update promise error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid promise ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// @desc    Delete promise (soft delete)
// @route   DELETE /api/promises/:id
// @access  Private
const deletePromise = async (req, res) => {
  try {
    const promise = await PromiseModel.findById(req.params.id);

    if (!promise || !promise.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Promise not found'
      });
    }

    // Check permissions
    if (promise.createdBy.toString() !== req.user._id.toString() &&
        !['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this promise'
      });
    }

    await PromiseModel.findByIdAndUpdate(req.params.id, { isActive: false });

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete promise error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid promise ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// @desc    Vote on promise status
// @route   POST /api/promises/:id/vote
// @access  Private
const voteOnPromise = async (req, res) => {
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

    // Update vote count
    promise.votes[voteType] += 1;
    await promise.save();

    res.json({
      success: true,
      data: {
        votes: promise.votes
      }
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

// @desc    Add evidence to promise
// @route   POST /api/promises/:id/evidence
// @access  Private
const addEvidence = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const promise = await PromiseModel.findById(req.params.id);

    if (!promise || !promise.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Promise not found'
      });
    }

    // Check permissions
    if (promise.createdBy.toString() !== req.user._id.toString() &&
        !['admin', 'moderator'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to add evidence to this promise'
      });
    }

    const evidence = {
      type: req.body.type,
      url: req.body.url,
      description: req.body.description,
      date: new Date()
    };

    promise.evidence.push(evidence);
    await promise.save();

    res.status(201).json({
      success: true,
      data: evidence
    });
  } catch (error) {
    console.error('Add evidence error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

module.exports = {
  getPromises,
  getPromise,
  createPromise,
  updatePromise,
  deletePromise,
  voteOnPromise,
  addEvidence
};