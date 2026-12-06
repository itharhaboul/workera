        import { Response } from 'express';
        import { AuthRequest } from '../middleware/verificationAuth';
        import { createTask, getTasksByProject, updateTask , deleteTask} from '../services/taskService';
        import prisma from '../lib/prisma';

        export async function createTaskController(req: AuthRequest, res: Response) {
          try {
            const { title, description ,columnId,projectId,priority,deadline,assignedToId} = req.body;
            const userId = req.userId as string;

              const task = await createTask
            (title, 
              description,
              userId,
              projectId,
              columnId ,
              priority || "MEDIUM",           // valeur par défaut si rien envoyé
              deadline ? new Date(deadline) : null,
              assignedToId || null);
            return res.status(201).json({ task }); //task en signulier psk  creation item par item
          } catch (err: any) {
            return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
          }
        }
        export async function getTasksController(req: AuthRequest, res: Response) {
          try {
            const projectId = req.query.projectId as string;
            const requestingUserId = req.userId as string;

            const filters = {
              search: req.query.search as string | undefined,
              priority: req.query.priority as string | undefined,
              columnId: req.query.columnId as string | undefined,
              assignedToId: req.query.assignedToId as string | undefined,   // NOUVEAU
              due: req.query.due as string | undefined,      //due filtre
            }

            const tasks = await getTasksByProject(projectId, requestingUserId, filters);
            return res.status(200).json({ tasks });

          } catch (err: any) {
            return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
          }
        }

        //Écris deleteTask en pseudo-code, dans l'ordre 🎯🎯
  //Chercher la tâche par taskId (comme findUnique)
        //Si elle n'existe pas → throw 404
        //Comparer task.userId avec requestingUserId → si différent, throw 403
        //Si tout est bon → modfiee réellement 

        export async function updateTaskController(req: AuthRequest, res: Response) {
          try {
      // req.params — les parties variables de l'URL (ex: l'id dans /api/projects/abc-123/members)
     //req.body — les données que le frontend envoie dans le formulaire (JSON)
       //req.userId — posé par le middleware, l'id de qui est connecté (extrait du token)
            const taskId = req.params.id as string; 
            const { title, description, columnId,priority, deadline, assignedToId} = req.body;
            const userId = req.userId as string;

            const updatedTask = await updateTask(taskId, title, description, columnId,
              userId,                                // 5ᵉ : requestingUserId (comme dans ton service)
              priority,                              // NOUVEAU
              deadline ? new Date(deadline) : null,  // NOUVEAU : texte → vraie date, ou null
              assignedToId || null  );                 // NOUVEAU : "" devient null);
            return res.status(200).json({ task: updatedTask });
          } catch (err: any) {
            return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
          }
        }
        //Écris deleteTask en pseudo-code, dans l'ordre 🎯🎯
        //Chercher la tâche par taskId (comme findUnique)
        //Si elle n'existe pas → throw 404
        //Comparer task.userId avec requestingUserId → si différent, throw 403
        //Si tout est bon → supprimer réellement (la fonction Prisma pour supprimer s'appelle delete
        export async function deleteTaskController(req: AuthRequest, res: Response) {
          try {
            const taskId = req.params.id as string;
            const userId = req.userId as string;

            const result = await deleteTask(taskId, userId);
            return res.status(200).json(result);
          } catch (err: any) {
            return res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
          }
        }                                                                    