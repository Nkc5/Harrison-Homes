import {Router} from 'express';
import multer from 'multer';
import { createFAQ, getAllFAQs, getFAQByID, updateFAQ, deleteFAQ } from '../controller/faq_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



// router.post('/faq',checkAuth, createFAQ);
// router.get("/faq",checkAuth, getAllFAQs)
// router.get("/faq/:id",checkAuth, getFAQByID)
// router.put("/faq/:id",checkAuth, updateFAQ)
// router.delete("/faq/:id",checkAuth, deleteFAQ)



/**
 * @swagger
 * tags:
 *   - name: FAQs
 *     description: FAQ management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     FAQ:
 *       type: object
 *       required:
 *         - question
 *         - answer
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the FAQ
 *         question:
 *           type: string
 *           description: The FAQ question
 *         answer:
 *           type: string
 *           description: The FAQ answer
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the FAQ was added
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
 * /faq:
 *   post:
 *     summary: Create a new FAQ
 *     tags: [FAQs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               question:
 *                 type: string
 *               answer:
 *                 type: string
 *     responses:
 *       201:
 *         description: The created FAQ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FAQ'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 */
router.post('/faq', checkAuth, createFAQ);

/**
 * @swagger
 * /faq:
 *   get:
 *     summary: Get all FAQs
 *     tags: [FAQs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all FAQs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/FAQ'
 *       401:
 *         description: Unauthorized
 */
router.get('/faq', checkAuth, getAllFAQs);

/**
 * @swagger
 * /faq/{id}:
 *   get:
 *     summary: Get FAQ by ID
 *     tags: [FAQs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The FAQ ID
 *     responses:
 *       200:
 *         description: FAQ details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FAQ'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: FAQ not found
 */
router.get('/faq/:id', checkAuth, getFAQByID);

/**
 * @swagger
 * /faq/{id}:
 *   put:
 *     summary: Update FAQ by ID
 *     tags: [FAQs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The FAQ ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               question:
 *                 type: string
 *               answer:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated FAQ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FAQ'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: FAQ not found
 */
router.put('/faq/:id', checkAuth, updateFAQ);

/**
 * @swagger
 * /faq/{id}:
 *   delete:
 *     summary: Delete FAQ by ID
 *     tags: [FAQs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The FAQ ID
 *     responses:
 *       200:
 *         description: FAQ deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: FAQ not found
 */
router.delete('/faq/:id', checkAuth, deleteFAQ);


export default router;