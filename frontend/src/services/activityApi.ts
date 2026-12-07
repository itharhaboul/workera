import type { Activity } from '../type/activity';

const PROJECTS_URL = import.meta.env.VITE_API_URL_PROJECTS; // .../api/projects (déjà dans ton .env)

export async function getActivityRequest(projectId: string, limit?: number): Promise<Activity[]> {
  const token = localStorage.getItem('token');

  const params = new URLSearchParams();
  if (limit) params.set('limit', String(limit));
  const query = params.toString();

  const res = await fetch(`${PROJECTS_URL}/${projectId}/activity${query ? `?${query}` : ''}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.activities;
}