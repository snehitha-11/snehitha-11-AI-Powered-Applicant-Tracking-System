/**
 * Job Routes
 * @swagger
 * tags:
 *   name: Jobs
 *   description: Job management endpoints
 */
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const jobController = require('../controllers/jobController');

/**
 * @swagger
 * /api/jobs:
 *   get:
 *     tags: [Jobs]
 *     summary: Get all jobs with filters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *       - in: query
 *         name: employmentType
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of jobs
 */
router.get('/', authenticate, jobController.getJobs);
router.get('/recommendations', authenticate, jobController.getRecommendedJobs);

/**
 * @swagger
 * /api/jobs/skills:
 *   get:
 *     tags: [Jobs]
 *     summary: Get all available skills
 *     security:
 *       - bearerAuth: []
 */
router.get('/skills', authenticate, jobController.getSkills);

/**
 * @swagger
 * /api/jobs/{id}:
 *   get:
 *     tags: [Jobs]
 *     summary: Get job details by ID
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', authenticate, jobController.getJob);

/**
 * @swagger
 * /api/jobs:
 *   post:
 *     tags: [Jobs]
 *     summary: Create a new job (Recruiter only)
 *     security:
 *       - bearerAuth: []
 */
router.post('/', [
  authenticate,
  authorize('recruiter', 'admin'),
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('description').trim().notEmpty().withMessage('Job description is required'),
  body('company').trim().notEmpty().withMessage('Company name is required'),
  validate,
], jobController.createJob);

/**
 * @swagger
 * /api/jobs/{id}:
 *   put:
 *     tags: [Jobs]
 *     summary: Update a job
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', [
  authenticate,
  authorize('recruiter', 'admin'),
  validate,
], jobController.updateJob);

/**
 * @swagger
 * /api/jobs/{id}:
 *   delete:
 *     tags: [Jobs]
 *     summary: Delete a job
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', authenticate, authorize('recruiter', 'admin'), jobController.deleteJob);

/**
 * @swagger
 * /api/jobs/{id}/applicants:
 *   get:
 *     tags: [Jobs]
 *     summary: Get applicants for a job (Recruiter only)
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id/applicants', authenticate, authorize('recruiter', 'admin'), jobController.getApplicants);

module.exports = router;
