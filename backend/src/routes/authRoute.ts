import { Router } from 'express';
import { validateSignup, validateLogin } from '../middlewares/validateAuth.js';
import { signup, login } from '../controllers/authController.js';

const router = Router();

router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);

export default router;