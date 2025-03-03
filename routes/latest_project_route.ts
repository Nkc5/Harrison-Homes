import {Router} from 'express';
import multer from 'multer';
import { createLatestProject, getAllLatestProjects, getLatestProjectByID, updateLatestProject, deleteLatestProject } from '../controller/latestProject_controller.js';
import checkAuth from '../middleware/authentication.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/latest',checkAuth, createLatestProject);
router.get("/latest",checkAuth, getAllLatestProjects)
router.get("/latest/:id",checkAuth, getLatestProjectByID)
router.put("/latest/:id",checkAuth, updateLatestProject)
router.delete("/latest/:id",checkAuth, deleteLatestProject)






export default router;