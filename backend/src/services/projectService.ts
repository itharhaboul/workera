import prisma from '../lib/prisma';

export async function createProject(name: string, ownerId: string) {
  const newProject = await prisma.project.create({
    data: {
      name,
      status: "active",
      ownerId,
    },
  });
  return newProject;
}

export async function getProjectsByUser(ownerId: string) {
  const projects = await prisma.project.findMany({
    where: { ownerId },
  });
  return projects;
}