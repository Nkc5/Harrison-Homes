import {Router} from 'express';
import {createProjects, getAllProjects, getProjectByID, deleteProject, updateProject} from '../controller/project_controller.js'


const router = Router();


router.post('/project', createProjects);
router.get('/projects', getAllProjects);
router.get('/project/:id', getProjectByID);
router.put('/project/:id', updateProject);
router.delete('/project/:id', deleteProject);









export default router;