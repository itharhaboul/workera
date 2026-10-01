import { Router } from 'express';
import { verificationAuth} from '../middleware/verificationAuth';
import { createColumnController, getColumnsController } from '../controllers/columnController';

const router = Router();

router.post('/', verificationAuth, createColumnController);
router.get('/',verificationAuth, getColumnsController);

export default router;