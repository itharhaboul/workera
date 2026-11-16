import prisma from '../lib/prisma';
export async function addMember(
    projectId: string,
    requestingUserId: string,   // qui FAIT la demande (doit être le owner)
    email: string,          
    role: string                // "OWNER" / "ADMIN" / "MEMBER"
  ) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
  
    if (!project) {
      throw { status: 404, message: "Project not found" };
    }
  //SEUL OWNER CAN ADD MEMBERS
    if (project.ownerId !== requestingUserId) {
      throw { status: 403, message: "Only the owner can add members" };
    }
    //  (on ne peut pas créer un 2e OWNER) =>data invalid 400
    if (role !== "ADMIN" && role !== "MEMBER") {
      throw { status: 400, message: "Role must be ADMIN or MEMBER" };
    }
    if (!email || !email.trim()) {
      throw { status: 400, message: "Email is required" };
    }
    //  on cherche le compte par email 
  const userToAdd = await prisma.user.findUnique({ where: { email: email.trim() } });
  if (!userToAdd) {
    throw { status: 404, message: "No account found with this email" };
  }
    //  le user exist deja dans un autre role
    if (userToAdd.id === project.ownerId) {
      throw { status: 409, message: "This user is already a member of the project" };
    }
    const existingMember = await prisma.projectMember.findFirst({
      where: { projectId, userId: userToAdd.id },
    });
    if (existingMember) {
      throw { status: 409, message: "This user is already a member of the project" };
    }
//cree le new member 201
    const newMember = await prisma.projectMember.create({
      data: {
        userId: userToAdd.id,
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


  export async function updateMemberRole(
    projectId: string,
    requestingUserId: string,
    targetUserId: string,
    role: string
  ) {
    if (role !== "ADMIN" && role !== "MEMBER") {
      throw { status: 400, message: "Role must be ADMIN or MEMBER" };
    }
  
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      throw { status: 404, message: "Project not found" };
    }
  
    if (project.ownerId !== requestingUserId) {
      throw { status: 403, message: "Only the owner can change roles" };
    }
  
    if (targetUserId === project.ownerId) {
      throw { status: 400, message: "The owner's role cannot be changed" };
    }
  
    const member = await prisma.projectMember.findFirst({
      where: { projectId, userId: targetUserId },
    });
    if (!member) {
      throw { status: 404, message: "This user is not a member of the project" };
    }
  
    return prisma.projectMember.update({
      where: { id: member.id },
      data: { role },
    });
  }