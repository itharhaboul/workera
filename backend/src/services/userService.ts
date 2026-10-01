import prisma from '../lib/prisma';

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      createdAt: true,
      // passwordHash volontairement exclu
    },
  });

  if (!user) {
    throw { status: 404, message: "User not found" };
  }

  return user;
}
// her job in assignedtodo bch we can nkhyrou tel tache l tel user..
export async function getAllUsers() {
  const users = await prisma.user.findMany({
    select: { id: true, username: true, email: true },
  });
  return users;
}