import prisma from '../lib/prisma';

type LogInput = {
  projectId: string;
  userId: string;        // اللي دار العملية (من الـ token)
  action: string;        // ex: 'TASK_CREATED'
  entityType: string;    // ex: 'TASK'
  entityId: string;
  message: string;       // ex: 'created task "Maquette"'  (بلا الاسم)
};

export async function logActivity(input: LogInput) {
  try {
    const actor = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { username: true },
    });
    const name = actor?.username || 'Someone';

    await prisma.activityLog.create({
      data: {
        projectId: input.projectId,
        userId: input.userId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        description: `${name} ${input.message}`,   // snapshot: الاسم وقت الحدث
      },
    });
  } catch (err) {
    // le log ne doit JAMAIS faire échouer l'action principale
    console.error('Activity log failed:', err);
  }
}