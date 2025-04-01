
import {Router} from 'express';
import {createUserSubmission, getAllUserSubmission} from '../controller/user_submission_controller.js'
import checkAuth from '../middleware/authentication.js';


const router = Router();

// router.post('/submission',checkAuth, createUserSubmission);
// router.get('/submissions',checkAuth, getAllUserSubmission);





/**
 * @swagger
 * tags:
 *   name: User Submissions
 *   description: User submission management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     UserSubmission:
 *       type: object
 *       required:
 *         - userId
 *         - content
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the submission
 *         userId:
 *           type: string
 *           description: ID of the submitting user
 *         content:
 *           type: string
 *           description: The submission content
 *         status:
 *           type: string
 *           enum: [pending, reviewed, approved, rejected]
 *           default: pending
 *           description: Current status of the submission
 *         feedback:
 *           type: string
 *           description: Admin feedback on the submission
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Submission creation timestamp
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 *     SubmissionRequest:
 *       type: object
 *       required:
 *         - content
 *       properties:
 *         content:
 *           type: string
 *           description: The submission content
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /submission:
 *   post:
 *     summary: Create a new user submission
 *     tags: [User Submissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SubmissionRequest'
 *     responses:
 *       201:
 *         description: Submission created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserSubmission'
 *       400:
 *         description: Bad request (missing or invalid fields)
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/submission', checkAuth, createUserSubmission);

/**
 * @swagger
 * /submissions:
 *   get:
 *     summary: Get all user submissions
 *     tags: [User Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter by user ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, reviewed, approved, rejected]
 *         description: Filter by submission status
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt]
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of submissions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UserSubmission'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/submissions', checkAuth, getAllUserSubmission);




export default router;