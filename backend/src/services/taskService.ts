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
  console.log("=== VALEURS REÇUES PAR LE SERVICE ===");
  console.log("projectId:", projectId);
  console.log("columnId:", columnId);
  console.log("userId:", userId);
  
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

export async function updateTask(  taskId: string,title: string,description: string,columnId:string,requestingUserId: string) 

{
  const task = await prisma.task.findUnique({ where: { id: taskId } });//on trouve si id de task yas dans bdd

  if (!task) {
    throw { status: 404, message: "Task not found ops" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
if (!role) {
  throw { status: 403, message: "You are not a member of this project" };
}
const isManager = role === "OWNER" || role === "ADMIN";
const isMine = task.userId === requestingUserId || task.assignedToId === requestingUserId;
if (!isManager && !isMine) {
  throw { status: 403, message: "You can't modify this task" };
}

  const updatedTask = await prisma.task.update({ //si deulmnt les 2 prop sont success tu peux faire votre modifction
    where: { id: taskId },
    data: { title, description, columnId },//hna kyn data twli 🎯
  });

  return updatedTask;
}

export async function deleteTask(taskId: string, requestingUserId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });

  if (!task) {
    throw { status: 404, message: "Task not found" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
  const isManager = role === "OWNER" || role === "ADMIN";
  if (!isManager && task.userId !== requestingUserId) {
    throw { status: 403, message: "You can't delete this task" };
  }

  await prisma.task.delete({ where: { id: taskId } });//hna mksh data  twli 🎯

  return { message: "Task deleted successfully yayy" };
}



