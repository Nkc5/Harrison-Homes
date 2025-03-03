import {Router} from 'express';
import multer from 'multer';
import { createBlog, getAllBlogs, getBlogByID, deleteBlog , updateBlog, createBlogType, getAllBlogsType} from '../controller/blog_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});




router.post('/blog',upload.array('files'),checkAuth, createBlog);
router.get('/blogs',checkAuth, getAllBlogs);
router.get('/blog/:id',checkAuth, getBlogByID);
router.put('/blog/:id',checkAuth, updateBlog);
router.delete('/blog/:id',checkAuth, deleteBlog);
router.post('/blog-type',checkAuth, createBlogType);
router.get('/blog-type',checkAuth, getAllBlogsType);






export default router;