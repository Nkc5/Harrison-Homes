import {Router} from 'express';
import multer from 'multer';
import { createLatestProject, getAllLatestProjects, getLatestProjectByID, updateLatestProject, deleteLatestProject } from '../controller/latestProject_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



// router.post('/latest',checkAuth, createLatestProject);
// router.get("/latest",checkAuth, getAllLatestProjects)
// router.get("/latest/:id",checkAuth, getLatestProjectByID)
// router.put("/latest/:id",checkAuth, updateLatestProject)
// router.delete("/latest/:id",checkAuth, deleteLatestProject)





/**
 * @swagger
 * tags:
 *   - name: Latest Projects
 *     description: Latest projects management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     LatestProject:
 *       type: object
 *       required:
 *         - title
 *         - description
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the latest project
 *         title:
 *           type: string
 *           description: The title of the project
 *         description:
 *           type: string
 *           description: The project description
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the project was added
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Error message
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /latest:
 *   post:
 *     summary: Create a new latest project
 *     tags: [Latest Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LatestProject'
 *     responses:
 *       201:
 *         description: The created project
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LatestProject'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 */
router.post('/latest', checkAuth, createLatestProject);

/**
 * @swagger
 * /latest:
 *   get:
 *     summary: Get all latest projects
 *     tags: [Latest Projects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all latest projects
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/LatestProject'
 *       401:
 *         description: Unauthorized
 */
router.get('/latest', checkAuth, getAllLatestProjects);

/**
 * @swagger
 * /latest/{id}:
 *   get:
 *     summary: Get a latest project by ID
 *     tags: [Latest Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The latest project ID
 *     responses:
 *       200:
 *         description: The latest project data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LatestProject'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Project not found
 */
router.get('/latest/:id', checkAuth, getLatestProjectByID);

/**
 * @swagger
 * /latest/{id}:
 *   put:
 *     summary: Update a latest project by ID
 *     tags: [Latest Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The latest project ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LatestProject'
 *     responses:
 *       200:
 *         description: The updated project
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LatestProject'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Project not found
 */
router.put('/latest/:id', checkAuth, updateLatestProject);

/**
 * @swagger
 * /latest/{id}:
 *   delete:
 *     summary: Delete a latest project by ID
 *     tags: [Latest Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The latest project ID
 *     responses:
 *       200:
 *         description: Project deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Project not found
 */
router.delete('/latest/:id', checkAuth, deleteLatestProject);




export default router;