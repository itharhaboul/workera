import type { ProjectMember } from '../type/projectMember';

const API_URL = import.meta.env.VITE_API_URL_PROJECTS; 

export async function getProjectsMemberRequest(projectId :string): Promise<ProjectMember[]> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${projectId}/members`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.members;                                   
} 

export async function addProjectMemberRequest(projectId: string,newUserId:string,role:string): Promise<ProjectMember> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${projectId}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({newUserId,role }),
  });
  const data = await res.json();  
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.member;
}


export async function updateProjectMemberRoleRequest(
  projectId: string,
  userId: string,
  role: string
): Promise<ProjectMember> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${projectId}/members/${userId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ role }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.member;
}