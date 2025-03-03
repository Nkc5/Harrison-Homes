import {Router} from 'express';
import {createProperty, getAllProperties, getPropertyByID, deleteProperty, updateProperty} from '../controller/property_controller.js'
import {upload} from '../config/multer.js';
import checkAuth from '../middleware/authentication.js';


const router = Router();


router.post('/property',upload.array('files'),checkAuth, createProperty);
router.get('/properties',checkAuth, getAllProperties);
router.get('/property/:id',checkAuth, getPropertyByID);
router.put('/property/:id',checkAuth, updateProperty);
router.delete('/property/:id',checkAuth, deleteProperty);









export default router;