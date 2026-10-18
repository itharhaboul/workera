import prisma from '../lib/prisma';
export async function getProjectsByUser(userId: string) {
  const projects = await prisma.project.findMany({
    where: {
      OR: [    //جيبلي المشاريع اللي أنا المالكة تاعها، أو المشاريع اللي أنا عضو فيها.
                         //  النتيجة: تشوفي Project A وProject B في الـ Dashboard
        { ownerId: userId },
        { projectMembers: { some: { userId } } },
      ],
    },
  });
  return projects;
}

export async function createProject(name: string, ownerId: string) {
  const newProject = await prisma.project.create({
    data: {
      name,
      status: "active",
      ownerId,
      members: {
        create: { userId: ownerId, role: "OWNER" },
      },
    },
  });
  return newProject;
}

