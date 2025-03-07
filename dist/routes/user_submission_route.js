import { Router } from 'express';
import { createUserSubmission, getAllUserSubmission } from '../controller/user_submission_controller.js';
import checkAuth from '../middleware/authentication.js';
const router = Router();
router.post('/submission', checkAuth, createUserSubmission);
router.get('/submissions', checkAuth, getAllUserSubmission);
export default router;
