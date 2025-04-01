import {Router} from 'express';
import multer from 'multer';
import { createBlog, getAllBlogs, getBlogByID, deleteBlog , updateBlog, createBlogType, getAllBlogsType, getBlogTypeById, updateBlogType, deleteBlogType} from '../controller/blog_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});




// router.post('/blog',upload.array('files'),checkAuth, createBlog);
// router.get('/blogs',checkAuth, getAllBlogs);
// router.get('/blog/:slug',checkAuth, getBlogByID);
// router.put('/blog/:id',checkAuth, upload.array('files'), updateBlog);
// router.delete('/blog/:id',checkAuth, deleteBlog);
// router.post('/blog-type',checkAuth, createBlogType);
// router.get('/blog-type',checkAuth, getAllBlogsType);
// router.get('/blog-type/:id',checkAuth, getBlogTypeById);
// router.patch('/blog-type/:id',checkAuth, updateBlogType);
// router.delete('/blog-type/:id',checkAuth, deleteBlogType);






/**
 * @swagger
 * tags:
 *   - name: Blogs
 *     description: Blog management
 *   - name: Blog Types
 *     description: Blog category/types management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Blog:
 *       type: object
 *       required:
 *         - title
 *         - content
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the blog
 *         title:
 *           type: string
 *           description: The blog title
 *         content:
 *           type: string
 *           description: The blog content
 *         files:
 *           type: array
 *           items:
 *             type: string
 *             format: binary
 *           description: Blog images/files
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the blog was added
 *     BlogType:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the blog type
 *         name:
 *           type: string
 *           description: The name of the blog type
 *         description:
 *           type: string
 *           description: Description of the blog type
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
 * /blog:
 *   post:
 *     summary: Create a new blog
 *     tags: [Blogs]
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
 *               content:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: The created blog
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Blog'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 */
router.post('/blog', upload.array('files'), checkAuth, createBlog);

/**
 * @swagger
 * /blogs:
 *   get:
 *     summary: Get all blogs
 *     tags: [Blogs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: List of all blogs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Blog'
 *       401:
 *         description: Unauthorized
 */
router.get('/blogs', checkAuth, getAllBlogs);

/**
 * @swagger
 * /blog/{slug}:
 *   get:
 *     summary: Get blog by slug
 *     tags: [Blogs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         schema:
 *           type: string
 *         required: true
 *         description: Blog slug
 *     responses:
 *       200:
 *         description: Blog data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Blog'
 *       404:
 *         description: Blog not found
 *       401:
 *         description: Unauthorized
 */
router.get('/blog/:slug', checkAuth, getBlogByID);

/**
 * @swagger
 * /blog/{id}:
 *   put:
 *     summary: Update a blog
 *     tags: [Blogs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Blog ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: The updated blog
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Blog'
 *       404:
 *         description: Blog not found
 *       401:
 *         description: Unauthorized
 */
router.put('/blog/:id', checkAuth, upload.array('files'), updateBlog);

/**
 * @swagger
 * /blog/{id}:
 *   delete:
 *     summary: Delete a blog
 *     tags: [Blogs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Blog ID
 *     responses:
 *       200:
 *         description: Blog deleted
 *       404:
 *         description: Blog not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/blog/:id', checkAuth, deleteBlog);

/**
 * @swagger
 * /blog-type:
 *   post:
 *     summary: Create a new blog type
 *     tags: [Blog Types]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BlogType'
 *     responses:
 *       201:
 *         description: The created blog type
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BlogType'
 *       401:
 *         description: Unauthorized
 */
router.post('/blog-type', checkAuth, createBlogType);

/**
 * @swagger
 * /blog-type:
 *   get:
 *     summary: Get all blog types
 *     tags: [Blog Types]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all blog types
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/BlogType'
 *       401:
 *         description: Unauthorized
 */
router.get('/blog-type', checkAuth, getAllBlogsType);

/**
 * @swagger
 * /blog-type/{id}:
 *   get:
 *     summary: Get blog type by ID
 *     tags: [Blog Types]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Blog type ID
 *     responses:
 *       200:
 *         description: Blog type data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BlogType'
 *       404:
 *         description: Blog type not found
 *       401:
 *         description: Unauthorized
 */
router.get('/blog-type/:id', checkAuth, getBlogTypeById);

/**
 * @swagger
 * /blog-type/{id}:
 *   patch:
 *     summary: Update a blog type
 *     tags: [Blog Types]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Blog type ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BlogType'
 *     responses:
 *       200:
 *         description: The updated blog type
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BlogType'
 *       404:
 *         description: Blog type not found
 *       401:
 *         description: Unauthorized
 */
router.patch('/blog-type/:id', checkAuth, updateBlogType);

/**
 * @swagger
 * /blog-type/{id}:
 *   delete:
 *     summary: Delete a blog type
 *     tags: [Blog Types]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Blog type ID
 *     responses:
 *       200:
 *         description: Blog type deleted
 *       404:
 *         description: Blog type not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/blog-type/:id', checkAuth, deleteBlogType);





export default router;