const express = require('express');
const { body, query } = require('express-validator');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const promiseController = require('../controllers/promiseController');

const router = express.Router();

// Validation rules
const promiseValidation = [
  body('title')
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description must be between 1 and 2000 characters'),
  body('category')
    .isIn(['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international'])
    .withMessage('Please select a valid category'),
  body('dateMade')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid deadline date'),
  body('priority')
    .optional()
    .isIn(['high', 'medium', 'low'])
    .withMessage('Priority must be high, medium, or low')
];

// @route   GET /api/promises
// @desc    Get all promises with advanced search and pagination
// @access  Public
router.get('/', optionalAuth, [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('category').optional().isIn(['economy', 'health', 'education', 'security', 'infrastructure', 'environment', 'social', 'international']),
  query('status').optional().isIn(['pending', 'in-progress', 'fulfilled', 'partially-fulfilled', 'broken', 'cancelled']),
  query('priority').optional().isIn(['high', 'medium', 'low']),
  query('verificationStatus').optional().isIn(['unverified', 'verified', 'disputed']),
  query('search').optional().isLength({ min: 1, max: 100 }),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601(),
  query('deadlineFrom').optional().isISO8601(),
  query('deadlineTo').optional().isISO8601(),
  query('minScore').optional().isInt({ min: 0, max: 100 }).toInt(),
  query('sortBy').optional().isIn(['dateMade', 'deadline', 'verificationScore', 'createdAt', 'relevance', 'viewCount']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  query('useElastic').optional().isBoolean().toBoolean()
], promiseController.getPromises);

// @route   GET /api/promises/:id
// @desc    Get single promise
// @access  Public
router.get('/:id', optionalAuth, promiseController.getPromise);

// @route   POST /api/promises
// @desc    Create new promise
// @access  Private
router.post('/', protect, promiseValidation, promiseController.createPromise);

// @route   PUT /api/promises/:id
// @desc    Update promise
// @access  Private
router.put('/:id', protect, [
  ...promiseValidation,
  body('status').optional().isIn(['pending', 'in-progress', 'fulfilled', 'partially-fulfilled', 'broken', 'cancelled'])
], promiseController.updatePromise);

// @route   DELETE /api/promises/:id
// @desc    Delete promise (soft delete)
// @access  Private
router.delete('/:id', protect, promiseController.deletePromise);

// @route   POST /api/promises/:id/vote
// @desc    Vote on promise status
// @access  Private
router.post('/:id/vote', protect, [
  body('voteType').isIn(['fulfilled', 'broken', 'uncertain']).withMessage('Invalid vote type')
], promiseController.voteOnPromise);

// @route   POST /api/promises/:id/evidence
// @desc    Add evidence to promise
// @access  Private
router.post('/:id/evidence', protect, [
  body('type').isIn(['document', 'image', 'video', 'link']).withMessage('Invalid evidence type'),
  body('url').isURL().withMessage('Please provide a valid URL'),
  body('description').optional().isLength({ max: 500 })
], promiseController.addEvidence);

module.exports = router;