import {Router} from 'express';
import multer from 'multer';
import { createBlog, getAllBlogs, getBlogByID, deleteBlog , updateBlog} from '../controller/blog_controller.js';

const router = Router();



router.post('/blog', createBlog);
router.get('/blogs', getAllBlogs);
router.get('/blog/:id', getBlogByID);
router.put('/blog/:id', updateBlog);
router.delete('/blog/:id', deleteBlog);






export default router;