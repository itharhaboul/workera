import { Router } from "express";
import { verificationAuth } from '../middleware/verificationAuth';
import { getCommentsController, createCommentController, deleteCommentController } from '../controllers/commentController';

const router = Router();

router.get('/tasks/:id/comments', verificationAuth, getCommentsController);
router.post('/tasks/:id/comments', verificationAuth, createCommentController);
router.delete('/comments/:id', verificationAuth, deleteCommentController);

export default router;