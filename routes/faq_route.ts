import {Router} from 'express';
import multer from 'multer';
import { createFAQ, getAllFAQs, getFAQByID, updateFAQ, deleteFAQ } from '../controller/faq_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/faq',checkAuth, createFAQ);
router.get("/faq",checkAuth, getAllFAQs)
router.get("/faq/:id",checkAuth, getFAQByID)
router.put("/faq/:id",checkAuth, updateFAQ)
router.delete("/faq/:id",checkAuth, deleteFAQ)






export default router;