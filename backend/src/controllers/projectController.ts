import { Response } from 'express';
import { AuthRequest } from '../middleware/verificationAuth';
import { createProject, getProjectsByUser } from '../services/projectService';

export async function createProjectController(req: AuthRequest, res: Response) {
  try {
    const { name } = req.body;
    const ownerId = req.userId as string;

    const project = await createProject(name, ownerId);
    return res.status(201).json({ project });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}

export async function getProjectsController(req: AuthRequest, res: Response) {
  try {
    const ownerId = req.userId as string;

    const projects = await getProjectsByUser(ownerId);
    return res.status(200).json({ projects });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}