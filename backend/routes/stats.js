const express = require('express');
const PromiseModel = require('../models/Promise');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/stats/overview
// @desc    Get overall statistics
// @access  Public
router.get('/overview', async (req, res) => {
  try {
    const totalPromises = await PromiseModel.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments({ isActive: true });

    // Status breakdown
    const statusStats = await PromiseModel.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Category breakdown
    const categoryStats = await PromiseModel.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Priority breakdown
    const priorityStats = await PromiseModel.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // Verification status
    const verificationStats = await PromiseModel.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$verificationStatus', count: { $sum: 1 } } }
    ]);

    // Average verification score
    const avgVerificationScore = await PromiseModel.aggregate([
      { $match: { isActive: true, verificationScore: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$verificationScore' } } }
    ]);

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentPromises = await PromiseModel.countDocuments({
      isActive: true,
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Fulfillment rate calculation
    const fulfilledPromises = await PromiseModel.countDocuments({
      isActive: true,
      status: { $in: ['fulfilled', 'partially-fulfilled'] }
    });
    const fulfillmentRate = totalPromises > 0 ? (fulfilledPromises / totalPromises) * 100 : 0;

    // Broken promises rate
    const brokenPromises = await PromiseModel.countDocuments({
      isActive: true,
      status: 'broken'
    });
    const brokenRate = totalPromises > 0 ? (brokenPromises / totalPromises) * 100 : 0;

    res.json({
      success: true,
      data: {
        totalPromises,
        totalUsers,
        fulfillmentRate: Math.round(fulfillmentRate * 100) / 100,
        brokenRate: Math.round(brokenRate * 100) / 100,
        statusBreakdown: statusStats,
        categoryBreakdown: categoryStats,
        priorityBreakdown: priorityStats,
        verificationBreakdown: verificationStats,
        averageVerificationScore: avgVerificationScore.length > 0 ? Math.round(avgVerificationScore[0].avg * 100) / 100 : 0,
        recentActivity: {
          newPromises: recentPromises
        }
      }
    });
  } catch (error) {
    console.error('Stats overview error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/stats/timeline
// @desc    Get promise timeline data
// @access  Public
router.get('/timeline', async (req, res) => {
  try {
    const timelineData = await PromiseModel.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: {
            year: { $year: '$dateMade' },
            month: { $month: '$dateMade' }
          },
          count: { $sum: 1 },
          fulfilled: {
            $sum: {
              $cond: [{ $in: ['$status', ['fulfilled', 'partially-fulfilled']] }, 1, 0]
            }
          },
          broken: {
            $sum: {
              $cond: [{ $eq: ['$status', 'broken'] }, 1, 0]
            }
          }
        }
      },
      {
        $project: {
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: 1
            }
          },
          count: 1,
          fulfilled: 1,
          broken: 1
        }
      },
      { $sort: { date: 1 } }
    ]);

    res.json({
      success: true,
      data: timelineData
    });
  } catch (error) {
    console.error('Stats timeline error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/stats/category-performance
// @desc    Get performance by category
// @access  Public
router.get('/category-performance', async (req, res) => {
  try {
    const categoryPerformance = await PromiseModel.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          total: { $sum: 1 },
          fulfilled: {
            $sum: {
              $cond: [{ $in: ['$status', ['fulfilled', 'partially-fulfilled']] }, 1, 0]
            }
          },
          broken: {
            $sum: {
              $cond: [{ $eq: ['$status', 'broken'] }, 1, 0]
            }
          },
          pending: {
            $sum: {
              $cond: [{ $eq: ['$status', 'pending'] }, 1, 0]
            }
          },
          inProgress: {
            $sum: {
              $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0]
            }
          }
        }
      },
      {
        $project: {
          category: '$_id',
          total: 1,
          fulfilled: 1,
          broken: 1,
          pending: 1,
          inProgress: 1,
          fulfillmentRate: {
            $cond: [
              { $gt: ['$total', 0] },
              { $multiply: [{ $divide: ['$fulfilled', '$total'] }, 100] },
              0
            ]
          }
        }
      },
      { $sort: { fulfillmentRate: -1 } }
    ]);

    res.json({
      success: true,
      data: categoryPerformance
    });
  } catch (error) {
    console.error('Category performance error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/stats/user-contributions
// @desc    Get user contribution statistics
// @access  Public
router.get('/user-contributions', async (req, res) => {
  try {
    const userContributions = await PromiseModel.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: 'users',
          localField: 'createdBy',
          foreignField: '_id',
          as: 'creator'
        }
      },
      { $unwind: '$creator' },
      {
        $group: {
          _id: '$createdBy',
          username: { $first: '$creator.username' },
          totalPromises: { $sum: 1 },
          fulfilledPromises: {
            $sum: {
              $cond: [{ $in: ['$status', ['fulfilled', 'partially-fulfilled']] }, 1, 0]
            }
          },
          reputation: { $first: '$creator.reputation' }
        }
      },
      {
        $project: {
          username: 1,
          totalPromises: 1,
          fulfilledPromises: 1,
          reputation: 1,
          successRate: {
            $cond: [
              { $gt: ['$totalPromises', 0] },
              { $multiply: [{ $divide: ['$fulfilledPromises', '$totalPromises'] }, 100] },
              0
            ]
          }
        }
      },
      { $sort: { totalPromises: -1 } },
      { $limit: 20 }
    ]);

    res.json({
      success: true,
      data: userContributions
    });
  } catch (error) {
    console.error('User contributions error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;