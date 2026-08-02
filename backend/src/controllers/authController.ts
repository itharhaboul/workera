import { Request, Response } from 'express';
import { signupUser, loginUser } from '../services/authService.js';

export async function signup(req: Request, res: Response) {
  try {
    const { email, password, username } = req.body;
    const result = await signupUser(email, password, username);
    return res.status(201).json(result);
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}