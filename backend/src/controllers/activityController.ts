import { Response } from 'express';
import { AuthRequest } from '../middleware/verificationAuth';
import { getActivityByProject } from '../services/activityService';

export async function getActivityController(req: AuthRequest, res: Response) {
  try {
    const projectId = req.params.id as string;               // vient de l'URL
    const requestingUserId = req.userId as string;           // vient du TOKEN
    const limit = req.query.limit as string | undefined;     // vient de la query string (facultatif)

    const activities = await getActivityByProject(projectId, requestingUserId, limit);
    return res.status(200).json({ activities });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}