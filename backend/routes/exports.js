const express = require('express');
const { query, validationResult } = require('express-validator');
const exportService = require('../services/exportService');
const PromiseModel = require('../models/Promise');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/exports/promises/csv
// @desc    Export promises to CSV
// @access  Private (Admin) or Public with filters
router.get('/promises/csv', protect, [
  query('category').optional().isIn(['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international']),
  query('status').optional().isIn(['pending', 'in-progress', 'fulfilled', 'partially-fulfilled', 'broken', 'cancelled']),
  query('priority').optional().isIn(['high', 'medium', 'low']),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
  query('limit').optional().isInt({ min: 1, max: 10000 }).toInt()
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
      category,
      status,
      priority,
      dateFrom,
      dateTo,
      limit = 1000
    } = req.query;

    // Build filter
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (dateFrom || dateTo) {
      filter.dateMade = {};
      if (dateFrom) filter.dateMade.$gte = new Date(dateFrom);
      if (dateTo) filter.dateMade.$lte = new Date(dateTo);
    }

    // Only admins can export all data, visitors get limited exports
    if (req.user.role !== 'admin') {
      filter.createdBy = req.user._id; // Users can only export their own promises
    }

    const promises = await PromiseModel.find(filter)
      .populate('createdBy', 'username')
      .limit(limit)
      .sort({ createdAt: -1 });

    const filename = `promises-export-${new Date().toISOString().split('T')[0]}.csv`;
    const filePath = await exportService.exportPromisesToCSV(promises, filename);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const fileStream = exportService.getFileStream(filePath);
    fileStream.pipe(res);

    // Clean up file after download
    fileStream.on('end', () => {
      exportService.cleanupFile(filePath);
    });
  } catch (error) {
    console.error('Export promises CSV error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/exports/promises/pdf
// @desc    Export promises to PDF
// @access  Private (Admin) or Public with filters
router.get('/promises/pdf', protect, [
  query('category').optional().isIn(['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international']),
  query('status').optional().isIn(['pending', 'in-progress', 'fulfilled', 'partially-fulfilled', 'broken', 'cancelled']),
  query('limit').optional().isInt({ min: 1, max: 500 }).toInt()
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
      category,
      status,
      limit = 100
    } = req.query;

    // Build filter
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (status) filter.status = status;

    // Only admins can export all data
    if (req.user.role !== 'admin') {
      filter.createdBy = req.user._id;
    }

    const promises = await PromiseModel.find(filter)
      .populate('createdBy', 'username')
      .limit(limit)
      .sort({ createdAt: -1 });

    const filename = `promises-report-${new Date().toISOString().split('T')[0]}.pdf`;
    const filePath = await exportService.exportPromisesToPDF(promises, filename);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const fileStream = exportService.getFileStream(filePath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      exportService.cleanupFile(filePath);
    });
  } catch (error) {
    console.error('Export promises PDF error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/exports/comments/csv
// @desc    Export comments to CSV
// @access  Private (Admin only)
router.get('/comments/csv', protect, authorize('admin'), [
  query('moderationStatus').optional().isIn(['pending', 'approved', 'rejected']),
  query('limit').optional().isInt({ min: 1, max: 10000 }).toInt()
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
      moderationStatus,
      limit = 1000
    } = req.query;

    const filter = { isActive: true };
    if (moderationStatus) filter.moderationStatus = moderationStatus;

    const comments = await Comment.find(filter)
      .populate('author', 'username')
      .populate('promise', 'title')
      .limit(limit)
      .sort({ createdAt: -1 });

    const filename = `comments-export-${new Date().toISOString().split('T')[0]}.csv`;
    const filePath = await exportService.exportCommentsToCSV(comments, filename);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const fileStream = exportService.getFileStream(filePath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      exportService.cleanupFile(filePath);
    });
  } catch (error) {
    console.error('Export comments CSV error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/exports/users/csv
// @desc    Export user statistics to CSV
// @access  Private (Admin only)
router.get('/users/csv', protect, authorize('admin'), [
  query('limit').optional().isInt({ min: 1, max: 10000 }).toInt()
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

    const { limit = 1000 } = req.query;

    // Get user statistics
    const stats = await User.aggregate([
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
          user: '$$ROOT',
          promiseCount: { $size: '$promises' },
          commentCount: { $size: '$comments' },
          voteCount: { $size: '$votes' }
        }
      },
      { $limit: limit }
    ]);

    const filename = `user-stats-export-${new Date().toISOString().split('T')[0]}.csv`;
    const filePath = await exportService.exportUserStatsToCSV(stats, filename);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const fileStream = exportService.getFileStream(filePath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      exportService.cleanupFile(filePath);
    });
  } catch (error) {
    console.error('Export user stats CSV error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/exports/stats/pdf
// @desc    Generate statistics report PDF
// @access  Private (Admin only)
router.get('/stats/pdf', protect, authorize('admin'), async (req, res) => {
  try {
    // Get comprehensive statistics
    const [
      totalPromises,
      activePromises,
      fulfilledPromises,
      brokenPromises,
      totalUsers,
      activeUsers,
      totalComments,
      totalVotes,
      categoryBreakdown,
      statusBreakdown,
      recentPromises
    ] = await Promise.all([
      PromiseModel.countDocuments({}),
      PromiseModel.countDocuments({ isActive: true }),
      PromiseModel.countDocuments({ status: 'fulfilled', isActive: true }),
      PromiseModel.countDocuments({ status: 'broken', isActive: true }),
      User.countDocuments({}),
      User.countDocuments({ isActive: true }),
      Comment.countDocuments({ isActive: true }),
      require('../models/Vote').countDocuments({ isActive: true }),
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
      PromiseModel.find({ isActive: true })
        .select('title createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    const stats = {
      totalPromises,
      activePromises,
      fulfilledPromises,
      brokenPromises,
      totalUsers,
      activeUsers,
      totalComments,
      totalVotes,
      categoryBreakdown,
      statusBreakdown,
      recentPromises
    };

    const filename = `statistics-report-${new Date().toISOString().split('T')[0]}.pdf`;
    const filePath = await exportService.generateStatsReport(stats, filename);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const fileStream = exportService.getFileStream(filePath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      exportService.cleanupFile(filePath);
    });
  } catch (error) {
    console.error('Generate stats report error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/exports/search/json
// @desc    Export search results to JSON
// @access  Private
router.get('/search/json', protect, [
  query('q').optional().isLength({ min: 1, max: 100 }),
  query('category').optional().isIn(['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international']),
  query('status').optional().isIn(['pending', 'in-progress', 'fulfilled', 'partially-fulfilled', 'broken', 'cancelled']),
  query('limit').optional().isInt({ min: 1, max: 1000 }).toInt()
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
      q: query,
      category,
      status,
      limit = 100
    } = req.query;

    // Use Elasticsearch for search
    const elasticsearch = require('../services/elasticsearch');
    const results = await elasticsearch.searchPromises(query, { category, status }, { limit });

    const filename = `search-results-${new Date().toISOString().split('T')[0]}.json`;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    res.json({
      metadata: {
        query,
        filters: { category, status },
        total: results.total,
        exportedAt: new Date().toISOString()
      },
      results: results.hits
    });
  } catch (error) {
    console.error('Export search results error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;