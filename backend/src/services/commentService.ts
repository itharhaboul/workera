import prisma from '../lib/prisma';
import { getMemberRole } from './projectMemberService';

const MAX_COMMENT_LENGTH = 1000;
//tâche existe (404) → je suis membre du projet (403) → je renvoie les commentaires
export async function getCommentsByTask(taskId: string, requestingUserId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw { status: 404, message: "Task not found" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }

  return prisma.comment.findMany({
    where: { taskId },
    include: { user: { select: { id: true, username: true } } },
    orderBy: { createdAt: 'asc' },
  });
}
//tâche existe (404) → je suis membre (403) → texte valide (400) → je crée le commentaire
export async function createComment(taskId: string, requestingUserId: string, content: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw { status: 404, message: "Task not found" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }

  const text = typeof content === 'string' ? content.trim() : '';
  if (!text) {
    throw { status: 400, message: "Comment cannot be empty" };
  }
  if (text.length > MAX_COMMENT_LENGTH) {
    throw { status: 400, message: `Comment must be at most ${MAX_COMMENT_LENGTH} characters` };
  }

  return prisma.comment.create({
    data: { content: text, taskId, userId: requestingUserId },
    include: { user: { select: { id: true, username: true } } },
  });
}
//commentaire existe (404) → je suis membre (403) → auteur ou OWNER/ADMIN (403) → je supprime
export async function deleteComment(commentId: string, requestingUserId: string) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { task: true },
  });
  if (!comment) {
    throw { status: 404, message: "Comment not found" };
  }

  const role = await getMemberRole(comment.task.projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }

  const isManager = role === "OWNER" || role === "ADMIN";
  if (!isManager && comment.userId !== requestingUserId) {
    throw { status: 403, message: "You can't delete this comment" };
  }

  await prisma.comment.delete({ where: { id: commentId } });
  return { message: "Comment deleted successfully" };
}