import { Router } from 'express';
import { verificationAuth } from '../middleware/verificationAuth';
import { createProjectController, getProjectsController } from '../controllers/projectController';

const router = Router();

router.post('/', verificationAuth, createProjectController);
router.get('/', verificationAuth, getProjectsController);

export default router;