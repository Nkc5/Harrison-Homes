import {Router} from 'express';
import multer from 'multer';
import { createHero, getAllHero, getHeroByID, deleteHero } from '../controller/hero_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



// router.post('/hero',checkAuth, upload.array('files'), createHero);
// router.get("/hero",checkAuth, getAllHero)
// router.get("/hero/:id",checkAuth, getHeroByID)
// router.delete("/hero/:id",checkAuth, deleteHero)





/**
 * @swagger
 * tags:
 *   - name: Hero
 *     description: Hero management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Hero:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the hero
 *         name:
 *           type: string
 *           description: The hero name
 *         files:
 *           type: array
 *           items:
 *             type: string
 *             format: binary
 *           description: Hero images/files
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the hero was added
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /hero:
 *   post:
 *     summary: Create a new hero
 *     tags: [Hero]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: The created hero
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Hero'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/hero', checkAuth, upload.array('files'), createHero);

/**
 * @swagger
 * /hero:
 *   get:
 *     summary: Get all heroes
 *     tags: [Hero]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all heroes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Hero'
 *       401:
 *         description: Unauthorized
 */
router.get('/hero', checkAuth, getAllHero);

/**
 * @swagger
 * /hero/{id}:
 *   get:
 *     summary: Get hero by ID
 *     tags: [Hero]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The hero ID
 *     responses:
 *       200:
 *         description: Hero details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Hero'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Hero not found
 */
router.get('/hero/:id', checkAuth, getHeroByID);

/**
 * @swagger
 * /hero/{id}:
 *   delete:
 *     summary: Delete hero by ID
 *     tags: [Hero]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The hero ID
 *     responses:
 *       200:
 *         description: Hero deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Hero not found
 */
router.delete('/hero/:id', checkAuth, deleteHero);





export default router;