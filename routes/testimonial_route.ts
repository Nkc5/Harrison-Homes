import {Router} from 'express';
import multer from 'multer';
import {createTestimonial, getAllTestimonial, getTestimonialByID, deleteTestimonial} from '../controller/testimonial_controller.js'


const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/testimonial',upload.array('files'), createTestimonial);
router.get('/testimonials', getAllTestimonial);
router.get('/testimonial/:id', getTestimonialByID);
// router.put('/project/:id', updateProject);
router.delete('/testimonial/:id', deleteTestimonial);









export default router;