export interface Attachment {
    id: string;
    fileName: string;
    size: number; // en octets
    taskId: string;
    userId: string;
    createdAt: string;
    user: { id: string; username: string }; // renvoyé par le backend (select)
  }