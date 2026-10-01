import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';//npm install jsonwebtoken

// "la forme" qu'un objet doit avoir .. quels champs il contient, et de quel type??
export interface AuthRequest extends Request {
  userId?: string;
}

export function verificationAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1]; // supp "Bearer "

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY as string) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}