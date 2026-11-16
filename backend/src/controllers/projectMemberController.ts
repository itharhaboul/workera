import { Response } from 'express';
import { AuthRequest } from '../middleware/verificationAuth';
import {addMember, getMembersByProject, updateMemberRole } from '../services/projectMemberService'

export async function addMemberController(req: AuthRequest, res: Response) {
    try {
      const projectId = req.params.id;//nqrw id men url
      const { email, role } = req.body;//nqrwwhoum men frontned ki yb3thouml serviceProjectMember
      const requestingUserId = req.userId as string;                          
  
      const member = await addMember(projectId, requestingUserId, email, role);
      return res.status(201).json({ member });
    } catch (err: any) {
      return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
    }
  }

 //→ Lit l'URL, appelle le service, renvoie le résultat. Aucune logique de vérification dedans 
 // le controller est juste un "messager"
  export async function getMembersByProjectController(req: AuthRequest, res: Response) {
    try {
      const projectId = req.params.id;
      const members = await getMembersByProject(projectId);
      return res.status(200).json({ members });
    } catch (err: any) {
      return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
    }
  }

  export async function updateMemberRoleController(req: AuthRequest, res: Response) {
    try {
      const projectId = req.params.id as string;
      const targetUserId = req.params.userId as string;
      const { role } = req.body;
      const requestingUserId = req.userId as string;
  
      const member = await updateMemberRole(projectId, requestingUserId, targetUserId, role);
      return res.status(200).json({ member });
    } catch (err: any) {
      return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
    }
  }