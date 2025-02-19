import {Router} from 'express';
import {createUser, getAllUsers, getUserByID, deleteUser, updateUser, loginUser} from '../controller/user_controller.js'

const router = Router();


router.post('/user', createUser);
router.post('/user/login', loginUser);
router.get('/users', getAllUsers);
router.get('/user/:id', getUserByID);
router.put('/user/:id', updateUser);
router.delete('/user/:id', deleteUser);





export default router;