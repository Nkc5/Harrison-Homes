import {Router} from 'express';
import {createProperty, getAllProperties, getPropertyByID, deleteProperty, updateProperty, deleteImage} from '../controller/property_controller.js'
import {upload} from '../config/multer.js';
import checkAuth from '../middleware/authentication.js';


const router = Router();


// router.post('/property',upload.array('files'),checkAuth, createProperty);
// router.get('/properties',checkAuth, getAllProperties);
// router.get('/property/:id',checkAuth, getPropertyByID);
// router.put('/property/:slug',checkAuth,upload.array('files'), updateProperty);
// router.delete('/property/image',checkAuth, deleteImage);
// router.delete('/property/:id',checkAuth, deleteProperty);





/**
 * @swagger
 * tags:
 *   name: Properties
 *   description: Property management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Property:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - price
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the property
 *         title:
 *           type: string
 *           description: Title of the property
 *         description:
 *           type: string
 *           description: Detailed description of the property
 *         price:
 *           type: number
 *           description: Price of the property
 *         location:
 *           type: string
 *           description: Location address
 *         bedrooms:
 *           type: number
 *           description: Number of bedrooms
 *         bathrooms:
 *           type: number
 *           description: Number of bathrooms
 *         area:
 *           type: number
 *           description: Area in square feet/meters
 *         type:
 *           type: string
 *           description: Property type (house, apartment, etc.)
 *         status:
 *           type: string
 *           enum: [available, sold, pending]
 *           default: available
 *           description: Current status of the property
 *         files:
 *           type: array
 *           items:
 *             type: string
 *             format: binary
 *           description: Property images
 *         slug:
 *           type: string
 *           description: URL-friendly property identifier
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Creation timestamp
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 *     PropertyImageDelete:
 *       type: object
 *       required:
 *         - propertyId
 *         - imageUrl
 *       properties:
 *         propertyId:
 *           type: string
 *           description: ID of the property
 *         imageUrl:
 *           type: string
 *           description: URL of the image to delete
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * /property:
 *   post:
 *     summary: Create a new property
 *     tags: [Properties]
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
 *               price:
 *                 type: number
 *               location:
 *                 type: string
 *               bedrooms:
 *                 type: number
 *               bathrooms:
 *                 type: number
 *               area:
 *                 type: number
 *               type:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [available, sold, pending]
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: The created property
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/property', upload.array('files'), checkAuth, createProperty);

/**
 * @swagger
 * /properties:
 *   get:
 *     summary: Get all properties
 *     tags: [Properties]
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
 *         name: type
 *         schema:
 *           type: string
 *         description: Filter by property type
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimum price filter
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Maximum price filter
 *       - in: query
 *         name: bedrooms
 *         schema:
 *           type: number
 *         description: Filter by number of bedrooms
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [available, sold, pending]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: List of properties
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Property'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get('/properties', checkAuth, getAllProperties);

/**
 * @swagger
 * /property/{id}:
 *   get:
 *     summary: Get property by ID
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Property ID
 *     responses:
 *       200:
 *         description: Property details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property not found
 *       500:
 *         description: Server error
 */
router.get('/property/:id', checkAuth, getPropertyByID);

/**
 * @swagger
 * /property/{slug}:
 *   put:
 *     summary: Update a property by slug
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         schema:
 *           type: string
 *         required: true
 *         description: Property slug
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
 *               price:
 *                 type: number
 *               location:
 *                 type: string
 *               bedrooms:
 *                 type: number
 *               bathrooms:
 *                 type: number
 *               area:
 *                 type: number
 *               type:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [available, sold, pending]
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Updated property
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Property'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property not found
 *       500:
 *         description: Server error
 */
router.put('/property/:slug', checkAuth, upload.array('files'), updateProperty);

/**
 * @swagger
 * /property/image:
 *   delete:
 *     summary: Delete a property image
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PropertyImageDelete'
 *     responses:
 *       200:
 *         description: Image deleted successfully
 *       400:
 *         description: Bad request (missing fields)
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property or image not found
 *       500:
 *         description: Server error
 */
router.delete('/property/image', checkAuth, deleteImage);

/**
 * @swagger
 * /property/{id}:
 *   delete:
 *     summary: Delete a property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Property ID
 *     responses:
 *       204:
 *         description: Property deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property not found
 *       500:
 *         description: Server error
 */
router.delete('/property/:id', checkAuth, deleteProperty);







export default router;