/**
 * Resume Routes
 * @swagger
 * tags:
 *   name: Resumes
 *   description: Resume upload and parsing endpoints
 */
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const resumeController = require('../controllers/resumeController');

/**
 * @swagger
 * /api/resumes/upload:
 *   post:
 *     tags: [Resumes]
 *     summary: Upload and parse a PDF resume
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               resume:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Resume parsed successfully
 */
router.post('/upload',
  authenticate,
  authorize('candidate'),
  resumeController.uploadMiddleware,
  resumeController.uploadResume
);

/**
 * @swagger
 * /api/resumes/me:
 *   get:
 *     tags: [Resumes]
 *     summary: Get current user's resume data
 *     security:
 *       - bearerAuth: []
 */
router.get('/me', authenticate, resumeController.getMyResume);

module.exports = router;
