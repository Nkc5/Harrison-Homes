import {Router} from 'express';
import {createProjects, getAllProjects, getProjectByID, deleteProject, updateProject, deleteImage} from '../controller/project_controller.js'
import {upload} from '../config/multer.js';
import checkAuth from '../middleware/authentication.js';


const router = Router();


router.post('/project',checkAuth, upload.fields([{ name: 'files' }, { name: 'floor' }]), createProjects);
router.get('/projects',checkAuth, getAllProjects);
router.get('/project/:id',checkAuth, getProjectByID);
router.put('/project/:id',checkAuth,upload.fields([{ name: 'files' }, { name: 'floor' }]), updateProject);
router.delete('/project/image',checkAuth, deleteImage);
router.delete('/project/:id',checkAuth, deleteProject);









export default router;