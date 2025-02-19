import {Router} from 'express';
import multer from 'multer';
import { createHero, getAllHero, getHeroByID, deleteHero } from '../controller/hero_controller.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/hero', upload.array('files'), createHero);
router.get("/hero", getAllHero)
router.get("/hero/:id", getHeroByID)
router.delete("/hero/:id", deleteHero)






export default router;