import {Router} from 'express';
import {createService, getAllServices, getServiceByID, updateService, deleteService} from '../controller/services_controller.js'
import {upload} from '../config/multer.js';
import checkAuth from '../middleware/authentication.js';


const router = Router();


router.post('/service',upload.array('files'),checkAuth, createService);
router.get('/service',checkAuth, getAllServices);
router.get('/service/:id',checkAuth, getServiceByID);
router.put('/service/:id',checkAuth,upload.array('files'), updateService);
router.delete('/service/:id',checkAuth, deleteService);









export default router;