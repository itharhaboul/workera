import prisma from '../lib/prisma';
import { getMemberRole } from './projectMemberService';

export async function getActivityByProject(
  projectId: string,
  requestingUserId: string,
  limit?: string
) {
  if (!projectId) {
    throw { status: 400, message: "projectId is required" };
  }

  const role = await getMemberRole(projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }

  // limit : par défaut 50, entre 1 et 100
  const parsed = parseInt(typeof limit === 'string' ? limit : '', 10);
  const take = Math.min(Math.max(Number.isNaN(parsed) ? 50 : parsed, 1), 100);

  return prisma.activityLog.findMany({
    where: { projectId },
    orderBy: { createdAt: 'desc' },     // du plus récent au plus ancien
    take,
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      description: true,
      createdAt: true,
      user: { select: { id: true, username: true } },
    },
  });
}