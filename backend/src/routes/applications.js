/**
 * Application Routes
 * @swagger
 * tags:
 *   name: Applications
 *   description: Job application endpoints
 */
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const applicationController = require('../controllers/applicationController');

/**
 * @swagger
 * /api/applications:
 *   post:
 *     tags: [Applications]
 *     summary: Apply to a job
 *     security:
 *       - bearerAuth: []
 */
router.post('/', [
  authenticate,
  authorize('candidate'),
  body('jobId').isInt().withMessage('Valid job ID is required'),
  validate,
], applicationController.applyToJob);

/**
 * @swagger
 * /api/applications/me:
 *   get:
 *     tags: [Applications]
 *     summary: Get current user's applications
 *     security:
 *       - bearerAuth: []
 */
router.get('/me', authenticate, applicationController.getMyApplications);

/**
 * @swagger
 * /api/applications/{id}/status:
 *   put:
 *     tags: [Applications]
 *     summary: Update application status (Recruiter only)
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id/status', [
  authenticate,
  authorize('recruiter', 'admin'),
  body('status').isIn(['pending', 'reviewed', 'shortlisted', 'rejected']).withMessage('Invalid status'),
  validate,
], applicationController.updateApplicationStatus);

module.exports = router;
