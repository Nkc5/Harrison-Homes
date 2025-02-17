import {Router} from 'express';
import {createProperty, getAllProperties, getPropertyByID, deleteProperty} from '../controller/property_controller.js'


const router = Router();


router.post('/property', createProperty);
router.get('/properties', getAllProperties);
router.get('/property/:id', getPropertyByID);
// router.put('/project/:id', updateProject);
router.delete('/property/:id', deleteProperty);









export default router;