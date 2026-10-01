import { Response } from 'express';
import { AuthRequest } from '../middleware/verificationAuth';
import { getUserById,getAllUsers } from '../services/userService';

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const user = await getUserById(req.userId as string);
    return res.status(200).json({ user });
  } catch (err: any) {
    return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
  }
}
//Appelle le service, renvoie le résultat en JSON. Exactement comme getMe, 
// mais pour tout le monde au lieu d'une seule personne.

export async function listUsers(req: AuthRequest, res: Response) {
  try {
    const users = await getAllUsers();
    return res.status(200).json({ users });
  } catch (err: any) {
    return res.status(500).json({ error: "Something went wrong" });
  }
}