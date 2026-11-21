export interface Comment {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  createdAt: string;
  user: { id: string; username: string }; // renvoyé par le backend (include + select)
}