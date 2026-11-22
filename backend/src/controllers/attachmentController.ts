import { Response } from 'express';
import { AuthRequest } from '../middleware/verificationAuth';
import { createAttachment, getAttachmentsByTask } from '../services/attachmentService';

export async function createAttachmentController(req: AuthRequest, res: Response) {
  try {
    const taskId = req.params.id as string;
    const requestingUserId = req.userId as string;

    const attachment = await createAttachment(taskId, requestingUserId, req.file);
    return res.status(201).json({ attachment });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}

export async function getAttachmentsController(req: AuthRequest, res: Response) {
  try {
    const taskId = req.params.id as string;
    const requestingUserId = req.userId as string;

    const attachments = await getAttachmentsByTask(taskId, requestingUserId);
    return res.status(200).json({ attachments });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}