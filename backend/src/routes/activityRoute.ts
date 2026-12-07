import { Router } from "express";
import { verificationAuth } from '../middleware/verificationAuth';
import { getActivityController } from '../controllers/activityController';

const router = Router();

router.get('/:id/activity', verificationAuth, getActivityController);

export default router;