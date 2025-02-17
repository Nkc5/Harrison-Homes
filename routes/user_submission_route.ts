
import {Router} from 'express';
import {createUserSubmission, getAllUserSubmission} from '../controller/user_submission_controller.js'


const router = Router();

router.post('/submission', createUserSubmission);
router.get('/submissions', getAllUserSubmission);


export default router;