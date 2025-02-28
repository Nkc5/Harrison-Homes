import {Router} from 'express';
import multer from 'multer';
import { createFAQ, getAllFAQs, getFAQByID, updateFAQ, deleteFAQ } from '../controller/faq_controller.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/faq', createFAQ);
router.get("/faq", getAllFAQs)
router.get("/faq/:id", getFAQByID)
router.put("/faq/:id", updateFAQ)
router.delete("/faq/:id", deleteFAQ)






export default router;