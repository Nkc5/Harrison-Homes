import {Router} from 'express';
import {createProjects, getAllProjects, getProjectByID, deleteProject, updateProject, deleteImage} from '../controller/project_controller.js'
import {upload} from '../config/multer.js';
import checkAuth from '../middleware/authentication.js';


const router = Router();


// router.post('/project',checkAuth, upload.fields([{ name: 'files' }, { name: 'floor' }]), createProjects);
// router.get('/projects',checkAuth, getAllProjects);
// router.get('/project/:slug',checkAuth, getProjectByID);
// router.put('/project/:id',checkAuth,upload.fields([{ name: 'files' }, { name: 'floor' }]), updateProject);
// router.delete('/project/image',checkAuth, deleteImage);
// router.delete('/project/:id',checkAuth, deleteProject);





/**
 * @swagger
 * tags:
 *   - name: Projects
 *     description: Project management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Project:
 *       type: object
 *       required:
 *         - title
 *         - description
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the project
 *         title:
 *           type: string
 *           description: The project title
 *         description:
 *           type: string
 *           description: The project description
 *         files:
 *           type: array
 *           items:
 *             type: string
 *             format: binary
 *           description: Project images/files
 *         floor:
 *           type: array
 *           items:
 *             type: string
 *             format: binary
 *           description: Project floor plan images
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the project was added
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /project:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               floor:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: The created project
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 *       401:
 *         description: Unauthorized
 */
router.post('/project', checkAuth, upload.fields([{ name: 'files' }, { name: 'floor' }]), createProjects);

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Get all projects
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all projects
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Project'
 *       401:
 *         description: Unauthorized
 */
router.get('/projects', checkAuth, getAllProjects);

/**
 * @swagger
 * /project/{slug}:
 *   get:
 *     summary: Get a project by its slug
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: The slug of the project
 *     responses:
 *       200:
 *         description: The requested project
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Project not found
 */
router.get('/project/:slug', checkAuth, getProjectByID);

/**
 * @swagger
 * /project/{id}:
 *   put:
 *     summary: Update an existing project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The project ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               floor:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: The updated project
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Project not found
 */
router.put('/project/:id', checkAuth, upload.fields([{ name: 'files' }, { name: 'floor' }]), updateProject);

/**
 * @swagger
 * /project/image:
 *   delete:
 *     summary: Delete a project image
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Image deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Image not found
 */
router.delete('/project/image', checkAuth, deleteImage);

/**
 * @swagger
 * /project/{id}:
 *   delete:
 *     summary: Delete a project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The project ID
 *     responses:
 *       200:
 *         description: Project deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Project not found
 */
router.delete('/project/:id', checkAuth, deleteProject);








export default router;