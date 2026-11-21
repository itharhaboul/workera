import type { Comment } from '../type/comment';

const TASKS_URL = import.meta.env.VITE_API_URL_TASKS;       // .../api/tasks
const COMMENTS_URL = import.meta.env.VITE_API_URL_COMMENTS; // .../api/comments (NOUVEAU dans .env)

export async function getCommentsRequest(taskId: string): Promise<Comment[]> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${TASKS_URL}/${taskId}/comments`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.comments;
}

export async function createCommentRequest(taskId: string, content: string): Promise<Comment> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${TASKS_URL}/${taskId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ content }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.comment;
}

export async function deleteCommentRequest(commentId: string): Promise<string> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${COMMENTS_URL}/${commentId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.message;
}