import {Router} from 'express';
import {createProperty, getAllProperties, getPropertyByID, deleteProperty, updateProperty} from '../controller/property_controller.js'
import {upload} from '../config/multer.js';


const router = Router();


router.post('/property',upload.array('files'), createProperty);
router.get('/properties', getAllProperties);
router.get('/property/:id', getPropertyByID);
router.put('/property/:id', updateProperty);
router.delete('/property/:id', deleteProperty);









export default router;