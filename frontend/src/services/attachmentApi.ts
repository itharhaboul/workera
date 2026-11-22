import type { Attachment } from '../type/attachment';

const TASKS_URL = import.meta.env.VITE_API_URL_TASKS; // .../api/tasks (déjà dans ton .env)

export async function getAttachmentsRequest(taskId: string): Promise<Attachment[]> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${TASKS_URL}/${taskId}/attachments`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.attachments;
}

export async function createAttachmentRequest(taskId: string, file: File): Promise<Attachment> {
  const token = localStorage.getItem('token');

  // Un fichier ne s'envoie pas en JSON : on utilise FormData.
  // Le nom de la clé ('file') doit être EXACTEMENT celui de upload.single('file') côté backend.
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${TASKS_URL}/${taskId}/attachments`, {
    method: 'POST',
    // ATTENTION : pas de 'Content-Type' ici ! Le navigateur le fabrique lui-même
    // (multipart/form-data + une valeur "boundary" indispensable).
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.attachment;
}