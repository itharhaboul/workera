import { Router } from 'express';
import { verificationAuth } from '../middleware/verificationAuth';
import { getMe,listUsers} from '../controllers/userController';

const router = Router();

router.get('/me', verificationAuth, getMe);
router.get('/', verificationAuth, listUsers);

export default router;