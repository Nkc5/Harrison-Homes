import { Router } from "express";
import multer from "multer";
import {
  createTestimonial,
  getAllTestimonial,
  getTestimonialByID,
  deleteTestimonial,
  updateTestimonial,
} from "../controller/testimonial_controller.js";
import checkAuth from "../middleware/authentication.js";

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

// router.post(
//   "/testimonial",
//   checkAuth,
//   upload.fields([
//     { name: "customer_image", maxCount: 1 },
//     { name: "property_image", maxCount: 20 },
//   ]),
//   createTestimonial
// );
// router.get("/testimonials", checkAuth, getAllTestimonial);
// router.get("/testimonial/:id", checkAuth, getTestimonialByID);
// router.patch(
//   "/testimonial/:id",
//   checkAuth,
//   upload.fields([
//     { name: "customer_image", maxCount: 1 },
//     { name: "property_image", maxCount: 20 },
//   ]),
//   updateTestimonial
// );
// router.delete("/testimonial/:id", checkAuth, deleteTestimonial);





/**
 * @swagger
 * tags:
 *   name: Testimonials
 *   description: Customer testimonial management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Testimonial:
 *       type: object
 *       required:
 *         - customer_name
 *         - testimonial_text
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the testimonial
 *         customer_name:
 *           type: string
 *           description: Name of the customer
 *         customer_image:
 *           type: string
 *           format: binary
 *           description: Customer profile image
 *         property_image:
 *           type: array
 *           items:
 *             type: string
 *             format: binary
 *           description: Property images (max 20)
 *         testimonial_text:
 *           type: string
 *           description: The testimonial content
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           description: Rating (1-5 stars)
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the testimonial was created
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /testimonial:
 *   post:
 *     summary: Create a new testimonial
 *     tags: [Testimonials]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               customer_name:
 *                 type: string
 *               testimonial_text:
 *                 type: string
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               customer_image:
 *                 type: string
 *                 format: binary
 *               property_image:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: The created testimonial
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Testimonial'
 *       400:
 *         description: Bad request (missing required fields)
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post(
  "/testimonial",
  checkAuth,
  upload.fields([
    { name: "customer_image", maxCount: 1 },
    { name: "property_image", maxCount: 20 },
  ]),
  createTestimonial
);

/**
 * @swagger
 * /testimonials:
 *   get:
 *     summary: Get all testimonials
 *     tags: [Testimonials]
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
 *     responses:
 *       200:
 *         description: List of testimonials
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Testimonial'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get("/testimonials", checkAuth, getAllTestimonial);

/**
 * @swagger
 * /testimonial/{id}:
 *   get:
 *     summary: Get testimonial by ID
 *     tags: [Testimonials]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Testimonial ID
 *     responses:
 *       200:
 *         description: Testimonial data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Testimonial'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Testimonial not found
 *       500:
 *         description: Server error
 */
router.get("/testimonial/:id", checkAuth, getTestimonialByID);

/**
 * @swagger
 * /testimonial/{id}:
 *   patch:
 *     summary: Update a testimonial
 *     tags: [Testimonials]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Testimonial ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               customer_name:
 *                 type: string
 *               testimonial_text:
 *                 type: string
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               customer_image:
 *                 type: string
 *                 format: binary
 *               property_image:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Updated testimonial
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Testimonial'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Testimonial not found
 *       500:
 *         description: Server error
 */
router.patch(
  "/testimonial/:id",
  checkAuth,
  upload.fields([
    { name: "customer_image", maxCount: 1 },
    { name: "property_image", maxCount: 20 },
  ]),
  updateTestimonial
);

/**
 * @swagger
 * /testimonial/{id}:
 *   delete:
 *     summary: Delete a testimonial
 *     tags: [Testimonials]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Testimonial ID
 *     responses:
 *       204:
 *         description: Testimonial deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Testimonial not found
 *       500:
 *         description: Server error
 */
router.delete("/testimonial/:id", checkAuth, deleteTestimonial);






export default router;
