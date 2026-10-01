import { Response } from 'express';
import { AuthRequest } from '../middleware/verificationAuth';
import { createColumn, getColumnsByProject } from '../services/columnService';

export async function createColumnController(req: AuthRequest, res: Response) {
  try {
    const { name, order, projectId } = req.body;
    const column = await createColumn(name, order, projectId);
    return res.status(201).json({ column });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}

export async function getColumnsController(req: AuthRequest, res: Response) {
  try {
    const { projectId } = req.query;
    const columns = await getColumnsByProject(projectId as string);
    return res.status(200).json({ columns });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}