import prisma from '../lib/prisma';
import { getMemberRole } from './projectMemberService';
import { Prisma } from '@prisma/client';   // for search task
import type { Task } from '@prisma/client';
import { logActivity } from './activityLogger';

const DUE_SOON_DAYS = 7; // FIX : cette constante manquait, elle est utilisée dans le filtre "due soon" plus bas

export async function createTask(
  title: string,
  description: string,
  userId: string,
  projectId: string,
  columnId: string,
  priority: string,
  deadline: Date | null,
  assignedToId: string | null
) {

  
  const role = await getMemberRole(projectId, userId);
if (!role) {
  throw { status: 403, message: "You are not a member of this project" };
}

  const newTask = await prisma.task.create({
    data: {
      title,
      description,
      userId,
      projectId,
      columnId,
      priority,
      deadline,
      assignedToId
    },
  });

  await logActivity({                                   // ACTIVITY LOG : on enregistre l'événement APRÈS que la création a réussi
    projectId,                                          // ACTIVITY LOG : dans quel projet
    userId,                                             // ACTIVITY LOG : qui a créé (vient du token)
    action: 'TASK_CREATED',                             // ACTIVITY LOG : le code de l'événement
    entityType: 'TASK',                                 // ACTIVITY LOG : le type d'objet concerné
    entityId: newTask.id,                               // ACTIVITY LOG : l'id de la tâche créée (pas une relation)
    message: `created task "${newTask.title}"`,         // ACTIVITY LOG : la phrase (le nom de la personne est ajouté par logActivity)
  });                                                   // ACTIVITY LOG : fin de l'appel

  return newTask;
}
type TaskFilters = {
  search?: string;
  priority?: string;
  columnId?: string;
  assignedToId?: string;   // NOUVEAU
  due?: string;   //new also
};

export async function getTasksByProject(projectId: string, requestingUserId: string,filters: TaskFilters = {} ) {
  if (!projectId) {
    throw { status: 400, message: "projectId is required" };
  }
  const role = await getMemberRole(projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }
  // on construit la condition pas à pas..for search task
  const where: Prisma.TaskWhereInput = { projectId };

  const text = typeof filters.search === 'string' ? filters.search.trim().slice(0, 100) : '';
  if (text) {
    where.OR = [
      { title: { contains: text, mode: 'insensitive' } },
      { description: { contains: text, mode: 'insensitive' } },
    ];
  }
  // filtre priorité
  if (typeof filters.priority === 'string' && filters.priority) {
    if (!['LOW', 'MEDIUM', 'HIGH'].includes(filters.priority)) {
      throw { status: 400, message: "Priority must be LOW, MEDIUM or HIGH" };
    }
    where.priority = filters.priority;
  }

  // filtre status (= colonne)
  if (typeof filters.columnId === 'string' && filters.columnId) {
    where.columnId = filters.columnId;
  }
    // filtre assigné
    if (typeof filters.assignedToId === 'string' && filters.assignedToId) {
      where.assignedToId = filters.assignedToId;
    }
      // filtre deadline
  if (typeof filters.due === 'string' && filters.due) {
    if (filters.due !== 'overdue' && filters.due !== 'soon') {
      throw { status: 400, message: "due must be overdue or soon" };
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);          // début d'aujourd'hui

    if (filters.due === 'overdue') {
      where.deadline = { lt: today };
    } else {
      const limit = new Date(today);
      limit.setUTCDate(limit.getUTCDate() + DUE_SOON_DAYS);
      where.deadline = { gte: today, lte: limit };
    }
  }

  return prisma.task.findMany({ where }); 
}

export async function updateTask(  taskId: string,title: string,description: string,columnId:string,requestingUserId: string,  
priority: string,               // NOUVEAU
deadline: Date | null,         
assignedToId: string | null)  

{
  const task = await prisma.task.findUnique({ where: { id: taskId } });//on trouve si id de task yas dans bdd

  if (!task) {
    throw { status: 404, message: "Task not found ops" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
if (!role) {
  throw { status: 403, message: "You are not a member of this project" };
}
//But : vérifier qu’un MEMBER ne déplace que ses tâches.
const isManager = role === "OWNER" || role === "ADMIN";
const isMine = task.userId === requestingUserId || task.assignedToId === requestingUserId;
if (!isManager && !isMine) {
  throw { status: 403, message: "You can't modify this task" }; //403!!
}
// NOUVEAU : la priorité doit être valide
if (priority !== "LOW" && priority !== "MEDIUM" && priority !== "HIGH") {
  throw { status: 400, message: "Priority must be LOW, MEDIUM or HIGH" };
}

// NOUVEAU : la personne assignée doit être membre du projet
if (assignedToId) {
  const assignedRole = await getMemberRole(task.projectId, assignedToId);
  if (!assignedRole) {
    throw { status: 400, message: "Assigned user is not a member of this project" };
  }
}

  const updatedTask = await prisma.task.update({ //si deulmnt les 2 prop sont success tu peux faire votre modifction
    where: { id: taskId },
    data: { title, description, columnId, priority, deadline, assignedToId },//hna kyn data twli 🎯
  });

  try {                                                              // ACTIVITY LOG : try/catch, un échec du log ne doit pas faire échouer la modification
    await logTaskChanges(task, updatedTask, requestingUserId);       // ACTIVITY LOG : on compare l'ancienne tâche (task) avec la nouvelle (updatedTask)
  } catch (err) {                                                    // ACTIVITY LOG : si le log plante...
    console.error('Activity log failed:', err);                      // ACTIVITY LOG : ...on l'écrit dans le terminal et on continue
  }                                                                  // ACTIVITY LOG : fin du try/catch

  return updatedTask;
}

// ACTIVITY LOG : fonction ajoutée. Elle compare l'ancienne et la nouvelle tâche et enregistre un événement par changement
async function logTaskChanges(before: Task, after: Task, actorId: string) {
  const base = {                          // ACTIVITY LOG : les champs communs à tous les événements de cette fonction
    projectId: after.projectId,           // ACTIVITY LOG : le projet de la tâche
    userId: actorId,                      // ACTIVITY LOG : qui a fait la modification
    entityType: 'TASK',                   // ACTIVITY LOG : toujours une tâche ici
    entityId: after.id,                   // ACTIVITY LOG : l'id de la tâche
  };
  const title = `"${after.title}"`;       // ACTIVITY LOG : le titre entre guillemets, pour les phrases

  // 1. ACTIVITY LOG : la tâche a changé de colonne (= de status)
  if (before.columnId !== after.columnId) {                                     // ACTIVITY LOG : la colonne a changé ?
    const columns = await prisma.column.findMany({                              // ACTIVITY LOG : on va chercher les deux colonnes pour avoir leurs noms
      where: { id: { in: [before.columnId, after.columnId] } },                 // ACTIVITY LOG : l'ancienne et la nouvelle colonne
      select: { id: true, name: true },                                         // ACTIVITY LOG : seulement id et nom
    });                                                                         // ACTIVITY LOG : fin de la requête
    const nameOf = (id: string) => columns.find((c) => c.id === id)?.name || 'unknown'; // ACTIVITY LOG : petite fonction id -> nom de colonne
    await logActivity({                                                         // ACTIVITY LOG : on enregistre l'événement
      ...base,                                                                  // ACTIVITY LOG : on reprend les champs communs
      action: 'TASK_MOVED',                                                     // ACTIVITY LOG : code de l'événement
      message: `moved task ${title} from "${nameOf(before.columnId)}" to "${nameOf(after.columnId)}"`, // ACTIVITY LOG : la phrase avec les deux noms de colonne
    });                                                                         // ACTIVITY LOG : fin de l'appel
  }                                                                             // ACTIVITY LOG : fin du cas "colonne"

  // 2. ACTIVITY LOG : la priorité a changé
  if (before.priority !== after.priority) {                                     // ACTIVITY LOG : la priorité a changé ?
    await logActivity({                                                         // ACTIVITY LOG : on enregistre l'événement
      ...base,                                                                  // ACTIVITY LOG : champs communs
      action: 'TASK_PRIORITY_CHANGED',                                          // ACTIVITY LOG : code de l'événement
      message: `changed the priority of task ${title} from ${before.priority} to ${after.priority}`, // ACTIVITY LOG : la phrase avec l'ancienne et la nouvelle priorité
    });                                                                         // ACTIVITY LOG : fin de l'appel
  }                                                                             // ACTIVITY LOG : fin du cas "priorité"

  // 3. ACTIVITY LOG : la personne assignée a changé
  if (before.assignedToId !== after.assignedToId) {                             // ACTIVITY LOG : l'assigné a changé ?
    let message = `unassigned task ${title}`;                                   // ACTIVITY LOG : par défaut, on a retiré l'assigné
    if (after.assignedToId) {                                                   // ACTIVITY LOG : mais s'il y a un nouvel assigné...
      const assignee = await prisma.user.findUnique({                           // ACTIVITY LOG : ...on cherche son nom
        where: { id: after.assignedToId },                                      // ACTIVITY LOG : par son id
        select: { username: true },                                             // ACTIVITY LOG : seulement le username
      });                                                                       // ACTIVITY LOG : fin de la requête
      message = `assigned task ${title} to ${assignee?.username || 'someone'}`; // ACTIVITY LOG : la phrase avec le nom du nouvel assigné
    }                                                                           // ACTIVITY LOG : fin du "s'il y a un nouvel assigné"
    await logActivity({ ...base, action: 'TASK_ASSIGNED', message });           // ACTIVITY LOG : on enregistre l'événement
  }                                                                             // ACTIVITY LOG : fin du cas "assigné"

  // 4. ACTIVITY LOG : titre, description ou deadline modifiés
  const beforeDeadline = before.deadline ? before.deadline.getTime() : null;    // ACTIVITY LOG : ancienne deadline en nombre (une Date ne se compare pas avec !==)
  const afterDeadline = after.deadline ? after.deadline.getTime() : null;       // ACTIVITY LOG : nouvelle deadline en nombre
  if (before.title !== after.title || before.description !== after.description || beforeDeadline !== afterDeadline) { // ACTIVITY LOG : un de ces trois champs a changé ?
    await logActivity({ ...base, action: 'TASK_UPDATED', message: `updated task ${title}` }); // ACTIVITY LOG : on enregistre l'événement
  }                                                                             // ACTIVITY LOG : fin du cas "titre/description/deadline"
}                                                                               // ACTIVITY LOG : fin de logTaskChanges

export async function deleteTask(taskId: string, requestingUserId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });

  if (!task) {
    throw { status: 404, message: "Task not found" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project,you can't delete this task" };
  }
  const isManager = role === "OWNER" || role === "ADMIN";
  if (!isManager && task.userId !== requestingUserId) {
    throw { status: 403, message: "You can't delete this task" };
  }

  await prisma.task.delete({ where: { id: taskId } });//hna mksh data  twli 🎯

  await logActivity({                                   // ACTIVITY LOG : on enregistre APRÈS la suppression réussie
    projectId: task.projectId,                          // ACTIVITY LOG : le projet de la tâche supprimée
    userId: requestingUserId,                           // ACTIVITY LOG : qui a supprimé
    action: 'TASK_DELETED',                             // ACTIVITY LOG : code de l'événement
    entityType: 'TASK',                                 // ACTIVITY LOG : type d'objet
    entityId: task.id,                                  // ACTIVITY LOG : id de la tâche (n'existe plus en base, c'est pour ça que ce n'est pas une relation)
    message: `deleted task "${task.title}"`,            // ACTIVITY LOG : le titre vient de la variable task chargée avant la suppression
  });                                                   // ACTIVITY LOG : fin de l'appel

  return { message: "Task deleted successfully yayy" };
}