import  type { Column } from '../type/column';

const API_URL = import.meta.env.VITE_API_URL_COLUMNS; // http://localhost:3000/api/columns

export async function getColumnsRequest(projectId: string): Promise<Column[]> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}?projectId=${projectId}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.columns;
}

  export async function createColumnRequest(name: string, order: number, projectId: string): Promise<Column> {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ name, order, projectId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data.column;
}