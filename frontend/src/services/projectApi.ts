import  type { Project } from '../type/project';

const API_URL = import.meta.env.VITE_API_URL_PROJECTS; // http://localhost:3000/api/projects

export async function getProjectsRequest(): Promise<Project[]> {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.projects;
} 

export async function createProjectRequest(name: string): Promise<Project> {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();  
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.project;
}