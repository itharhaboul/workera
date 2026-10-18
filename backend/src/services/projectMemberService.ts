import prisma from '../lib/prisma';
export async function addMember(
    projectId: string,
    requestingUserId: string,   // qui FAIT la demande (doit être le owner)
    newUserId: string,          // qui ON AJOUTE comme membre
    role: string                // "OWNER" / "ADMIN" / "MEMBER"
  ) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
  
    if (!project) {
      throw { status: 404, message: "Projectmembere not found" };
    }
  
    if (project.ownerId !== requestingUserId) {
      throw { status: 403, message: "Only the owner can add members" };
    }
  
    const newMember = await prisma.projectMember.create({
      data: {
        userId: newUserId,
        projectId,
        role,
      },
    });
  
    return newMember;
  }

  //ici on list just les membre de projects id
  export async function getMembersByProject(projectId: string) {
    const members = await prisma.projectMember.findMany({
      where: { projectId },
    });
    return members;
  }

  //quel est le rôle de cet utilisateur dans ce projet ?
  export async function getMemberRole(projectId: string, userId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return null;
    if (project.ownerId === userId) return "OWNER";
  
    const member = await prisma.projectMember.findFirst({
      where: { projectId, userId },
    });
    return member ? member.role : null;
  }