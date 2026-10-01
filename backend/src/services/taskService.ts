import prisma from '../lib/prisma';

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

export async function getTasksByUser(userId: string) {
  const tasks = await prisma.task.findMany({
    where: { userId },
  });

  return tasks;
}

export async function updateTask(  taskId: string,title: string,description: string,columnId:string,requestingUserId: string) 

{
  const task = await prisma.task.findUnique({ where: { id: taskId } });//on trouve si id de task yas dans bdd

  if (!task) {
    throw { status: 404, message: "Task not found ops" };
  }

  if (task.userId !== requestingUserId) {// ici on relie le id task avec son owner..
    throw { status: 403, message: "You don't own this task !!" };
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

  if (task.userId !== requestingUserId) {
    throw { status: 403, message: "You don't own this task" };
  }

  await prisma.task.delete({ where: { id: taskId } });//hna mksh data  twli 🎯

  return { message: "Task deleted successfully yayy" };
}