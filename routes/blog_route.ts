import {Router} from 'express';
import multer from 'multer';
import { createBlog, getAllBlogs, getBlogByID, deleteBlog , updateBlog, createBlogType, getAllBlogsType} from '../controller/blog_controller.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});




router.post('/blog',upload.array('files'), createBlog);
router.get('/blogs', getAllBlogs);
router.get('/blog/:id', getBlogByID);
router.put('/blog/:id', updateBlog);
router.delete('/blog/:id', deleteBlog);
router.post('/blog-type', createBlogType);
router.get('/blog-type', getAllBlogsType);






export default router;