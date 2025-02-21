import {Router} from 'express';
import {createService, getAllServices, getServiceByID, updateService, deleteService} from '../controller/services_controller.js'
import {upload} from '../config/multer.js';


const router = Router();


router.post('/service',upload.array('files'), createService);
router.get('/service', getAllServices);
router.get('/service/:id', getServiceByID);
router.put('/service/:id', updateService);
router.delete('/service/:id', deleteService);









export default router;