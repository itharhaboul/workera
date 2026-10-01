import type { User } from '../type/user';

const API_URL = import.meta.env.VITE_API_URL_USERS;
//Elle fait 4 choses : récupère le token, envoie une requête GET vers /me, avec le token dans le header, et renvoie data.user.
export async function getMeRequest(): Promise<User> {
  const token = localStorage.getItem('token');

  const res = await fetch(`${API_URL}/me`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data.user;
}

export async function getAllUsersRequest(): Promise<User[]> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data.users;
}