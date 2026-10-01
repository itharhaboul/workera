import prisma from '../lib/prisma';

export async function createColumn(name: string, order: number, projectId: string) {
  const newColumn = await prisma.column.create({
    data: {
      name,
      order,
      projectId,
    },
  });
  return newColumn;
}

export async function getColumnsByProject(projectId: string) {
  const columns = await prisma.column.findMany({
    where: { projectId },
  });
  return columns;
}