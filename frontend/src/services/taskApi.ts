import type { Task } from '../type/task';

const API_URL = import.meta.env.VITE_API_URL_TASKS; 



export async function getTasksRequest(projectId: string ,   filters: { search?: string; priority?: string; columnId?: string; assignedToId?: string; due?: string } = {}
): Promise<Task[]> {
  const token = localStorage.getItem('token');
  const params = new URLSearchParams({ projectId });
  if (filters.search) params.set('search', filters.search);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.columnId) params.set('columnId', filters.columnId);
  if (filters.assignedToId) params.set('assignedToId', filters.assignedToId);   // NOUVEAU
  if (filters.due) params.set('due', filters.due); 
  
  const res = await fetch(`${API_URL}?${params.toString()}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.tasks;
}

export async function createTaskRequest(
  title: string,
  description: string,
  projectId: string,
  columnId: string,
  priority: string,
  deadline: string | null,                                                                                                
  assignedToId: string | null
): Promise<Task> {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },                                                                                                                                                                                                                         
    body: JSON.stringify({ title, description, projectId, columnId, priority, deadline, assignedToId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.task;
}
export async function updateTaskRequest(  taskId: string ,
  title: string,
  description: string,
  columnId: string,
  priority: string,
  deadline: string | null,
  assignedToId: string | null): Promise<Task> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${taskId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ title, description, columnId, priority, deadline, assignedToId}),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data.task;
}

export async function deleteTaskRequest(taskId: string): Promise<void> {  //void psk mksh haja nrj3ouha when we delete🎯
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${taskId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`, 
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
}