import { Router } from 'express';
import { validateSignup, validateLogin } from '../middleware/validateAuth';
import { signup, login } from '../controllers/authController';

const router = Router();

router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);

export default router;