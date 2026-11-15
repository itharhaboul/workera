import prisma from '../lib/prisma';
import { getMemberRole } from './projectMemberService';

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

export async function getTasksByProject(projectId: string, requestingUserId: string) {
  if (!projectId) {
    throw { status: 400, message: "projectId is required" };
  }
  const role = await getMemberRole(projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }
  return prisma.task.findMany({ where: { projectId } });
}

export async function updateTask(  taskId: string,title: string,description: string,columnId:string,requestingUserId: string,  
priority: string,               // NOUVEAU
deadline: Date | null,          // NOUVEAU
assignedToId: string | null) // NOUVEAU 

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



