import { Response } from 'express';
import { AuthRequest } from '../middleware/verificationAuth';
import { getCommentsByTask, createComment, deleteComment } from '../services/commentService';

export async function getCommentsController(req: AuthRequest, res: Response) {
  try {
    const taskId = req.params.id as string;
    const requestingUserId = req.userId as string;

    const comments = await getCommentsByTask(taskId, requestingUserId);
    return res.status(200).json({ comments });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}

export async function createCommentController(req: AuthRequest, res: Response) {
  try {
    const taskId = req.params.id as string;
    const { content } = req.body;
    const requestingUserId = req.userId as string;

    const comment = await createComment(taskId, requestingUserId, content);
    return res.status(201).json({ comment });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}

export async function deleteCommentController(req: AuthRequest, res: Response) {
  try {
    const commentId = req.params.id as string;
    const requestingUserId = req.userId as string;

    const result = await deleteComment(commentId, requestingUserId);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}