import {Router} from 'express';
import multer from 'multer';
import { createHero, getAllHero, getHeroByID, deleteHero } from '../controller/hero_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/hero',checkAuth, upload.array('files'), createHero);
router.get("/hero",checkAuth, getAllHero)
router.get("/hero/:id",checkAuth, getHeroByID)
router.delete("/hero/:id",checkAuth, deleteHero)






export default router;