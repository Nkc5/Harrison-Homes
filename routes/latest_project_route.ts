import {Router} from 'express';
import multer from 'multer';
import { createLatestProject, getAllLatestProjects, getLatestProjectByID, updateLatestProject, deleteLatestProject } from '../controller/latestProject_controller.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({storage});



router.post('/latest', createLatestProject);
router.get("/latest", getAllLatestProjects)
router.get("/latest/:id", getLatestProjectByID)
router.put("/latest/:id", updateLatestProject)
router.delete("/latest/:id", deleteLatestProject)






export default router;