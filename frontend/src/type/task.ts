export interface Task {
    id: string;
    title: string;
    description: string;
    projectId: string;
    columnId: string;
    userId: string;
    priority?: string;
    deadline?: string;
    createdAt: string;
  }