import {Router} from 'express';
import {createTestimonial, getAllTestimonial, getTestimonialByID, deleteTestimonial} from '../controller/testimonial_controller.js'


const router = Router();


router.post('/testimonial', createTestimonial);
router.get('/testimonials', getAllTestimonial);
router.get('/testimonial/:id', getTestimonialByID);
// router.put('/project/:id', updateProject);
router.delete('/testimonial/:id', deleteTestimonial);









export default router;