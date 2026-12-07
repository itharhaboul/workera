export interface Activity {
    id: string;
    action: string;      // ex: 'TASK_CREATED'
    entityType: string;  // ex: 'TASK'
    entityId: string;
    description: string; // la phrase complète, ex: 'amira created task "X"'
    createdAt: string;
    user: { id: string; username: string }; // renvoyé par le backend (select)
  }