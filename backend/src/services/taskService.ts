import prisma from '../lib/prisma';
import { getMemberRole } from './projectMemberService';
import { Prisma } from '@prisma/client';   // for search task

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

  return updatedTask;
}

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

  return { message: "Task deleted successfully yayy" };
}



