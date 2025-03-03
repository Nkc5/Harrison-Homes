import {Router} from 'express';
import {createUser, getAllUsers, getUserByID, deleteUser, updateUser, loginUser, logoutUser} from '../controller/user_controller.js'
import checkAuth from '../middleware/authentication.js';

const router = Router();


router.post('/user', createUser);
router.post('/user/login', loginUser);
router.get('/users',checkAuth, getAllUsers);
router.get('/user/:id',checkAuth, getUserByID);
router.put('/user/:id',checkAuth, updateUser);
router.delete('/user/:id',checkAuth, deleteUser);
router.post('/user/logout',checkAuth, logoutUser);





export default router;