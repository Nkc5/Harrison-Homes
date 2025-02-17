import {Router} from 'express';
import multer from 'multer';
import { createHero } from '../controller/hero_controller.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/hero', upload.single('file'), createHero);






export default router;