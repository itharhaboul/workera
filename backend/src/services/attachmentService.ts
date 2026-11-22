import { randomUUID } from 'crypto';
import prisma from '../lib/prisma';
import { getMemberRole } from './projectMemberService';
import { getSupabase, ATTACHMENTS_BUCKET } from '../lib/supabase'; 
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo

// type autorisee
const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
  'text/plain': 'txt',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};

// la forme du fichier que multer nous donne (le service ne connaît pas req ni res)
type UploadedFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

function cleanFileName(name: string) {
  // multer lit les noms de fichiers en latin1 : on les remet en UTF-8 (accents, arabe)
  const decoded = Buffer.from(name, 'latin1').toString('utf8');
  const cleaned = decoded.replace(/[\\/\u0000-\u001f]/g, '').trim();
  return cleaned.slice(0, 200) || 'file';
}

export async function createAttachment(
  taskId: string,
  requestingUserId: string,
  file: UploadedFile | undefined
) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw { status: 404, message: "Task not found" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }

  if (!file) {
    throw { status: 400, message: "File is required" };
  }
  if (file.size > MAX_FILE_SIZE) {
    throw { status: 400, message: "File must be at most 5 MB" };
  }
  const extension = ALLOWED_TYPES[file.mimetype];
  if (!extension) {
    throw { status: 400, message: "This file type is not allowed" };
  }

  // le chemin est fabriqué par le backend, jamais par le client
  const filePath = `${task.projectId}/${taskId}/${randomUUID()}.${extension}`;

  const { error } = await getSupabase()
    .storage.from(ATTACHMENTS_BUCKET)
    .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: false });
  if (error) {
    console.error('STORAGE ERROR:', error);
    throw { status: 500, message: "Could not store the file" };
  }

  try {
    return await prisma.attachment.create({
      data: {
        fileName: cleanFileName(file.originalname),
        filePath,
        size: file.size,
        taskId,
        userId: requestingUserId,
      },
      select: {
        id: true, fileName: true, size: true, taskId: true, userId: true, createdAt: true,
        user: { select: { id: true, username: true } },
      },
    });
  } catch (err) {
    // la fiche n'a pas pu être créée : on retire le fichier pour ne pas laisser d'orphelin
    await getSupabase().storage.from(ATTACHMENTS_BUCKET).remove([filePath]);
    throw err;
  }
}

export async function getAttachmentsByTask(taskId: string, requestingUserId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });//just pour member de projet
  if (!task) {
    throw { status: 404, message: "Task not found" };
  }

  const role = await getMemberRole(task.projectId, requestingUserId);
  if (!role) {
    throw { status: 403, message: "You are not a member of this project" };
  }

  return prisma.attachment.findMany({
    where: { taskId },
    select: {
      id: true, fileName: true, size: true, taskId: true, userId: true, createdAt: true,
      user: { select: { id: true, username: true } },
    },
    orderBy: { createdAt: 'asc' },
  });
}