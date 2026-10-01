import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMeRequest, getAllUsersRequest } from '../../../services/userApi';
import { getProjectsRequest, createProjectRequest } from '../../../services/projectApi';
import { getColumnsRequest, createColumnRequest } from '../../../services/columnApi';
import { createTaskRequest, getTasksRequest, deleteTaskRequest, updateTaskRequest } from '../../../services/taskApi';
import type { User } from '../../../type/user';
import type { Project } from '../../../type/project';
import type { Column } from '../../../type/column';
import type { Task } from '../../../type/task';
import styles from './dashboard.module.css';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [columns, setColumns] = useState<Column[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [newProjectName, setNewProjectName] = useState('');
  const [newColumnName, setNewColumnName] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [deadline, setDeadline] = useState('');
  const [assignedToId, setAssignedToId] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    getMeRequest().then(setUser).catch(() => {
      localStorage.removeItem('token');
      navigate('/login');
    });
    getProjectsRequest().then(setProjects).catch((err) => console.error(err));
    getAllUsersRequest().then(setUsers).catch((err) => console.error(err));
  }, [navigate]);

  useEffect(() => {
    if (!selectedProject) {
      setColumns([]);
      setTasks([]);
      return;
    }
    getColumnsRequest(selectedProject).then(setColumns).catch((err) => console.error(err));
    getTasksRequest()
      .then((data) => setTasks(data.filter((t) => t.projectId === selectedProject)))
      .catch((err) => console.error(err));
  }, [selectedProject]);

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    try {
      const newProject = await createProjectRequest(newProjectName);
      setProjects([...projects, newProject]);
      setNewProjectName('');
    } catch (err: any) {
      console.error(err.message);
    }
  }

  async function handleCreateColumn(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject) return;
    try {
      const order = columns.length;
      const newColumn = await createColumnRequest(newColumnName, order, selectedProject);
      setColumns([...columns, newColumn]);
      setNewColumnName('');
    } catch (err: any) {
      console.error(err.message);
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject || !columnId) return;
    try {
      const newTask = await createTaskRequest(
        title, description, selectedProject, columnId, priority, deadline || null, assignedToId || null
      );
      setTasks([...tasks, newTask]);
      setTitle('');
      setDescription('');
      setDeadline('');
      setAssignedToId('');
    } catch (err: any) {
      console.error(err.message);
    }
  }

  async function handleDeleteTask(taskId: string) {
    try {
      await deleteTaskRequest(taskId);
      setTasks(tasks.filter((task) => task.id !== taskId));
    } catch (err: any) {
      console.error(err.message);
    }
  }

  async function handleMoveTask(task: Task, newColumnId: string) {
    try {
      const updated = await updateTaskRequest(
        task.id, task.title, task.description, newColumnId, task.priority, task.deadline, task.assignedToId
      );
      setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err: any) {
      console.error(err.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  if (!user) return <p>Loading...</p>;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Welcome, {user.username}</h1>
        <button onClick={handleLogout} className={styles.button}>Logout</button>

        <h2 className={styles.subtitle}>Projects</h2>
        <form onSubmit={handleCreateProject} className={styles.form}>
          <input
            placeholder="New project name"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            className={styles.input}
            required
          />
          <button type="submit" className={styles.button}>Create Project</button>
        </form>

        <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)} className={styles.input}>
          <option value="">-- Select a project --</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        {selectedProject && (
          <>
            <h2 className={styles.subtitle}>Columns</h2>
            <form onSubmit={handleCreateColumn} className={styles.form}>
              <input
                placeholder="New column name"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                className={styles.input}
                required
              />
              <button type="submit" className={styles.button}>Create Column</button>
            </form>

            <ul className={styles.taskList}>
              {tasks.map((task) => (
                <li key={task.id} className={styles.taskItem}>
                  <span>
                    <strong>{task.title}</strong> — {task.description} ({task.priority})
                    {task.assignedToId && (
                      <> — Assigned to: {users.find((u) => u.id === task.assignedToId)?.username}</>
                    )}
                  </span>
                  <select value={task.columnId} onChange={(e) => handleMoveTask(task, e.target.value)}>
                    {columns.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <button onClick={() => handleDeleteTask(task.id)}>Delete</button>
                </li>
              ))}
            </ul>

            <h2 className={styles.subtitle}>Create Task</h2>
            <form onSubmit={handleCreateTask} className={styles.form}>
              <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className={styles.input} required />
              <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className={styles.input} required />
              <select value={columnId} onChange={(e) => setColumnId(e.target.value)} className={styles.input} required>
                <option value="">-- Column --</option>
                {columns.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={styles.input}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
              <select value={assignedToId} onChange={(e) => setAssignedToId(e.target.value)} className={styles.input}>
                <option value="">-- Assign to (optional) --</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.username}</option>
                ))}
              </select>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={styles.input} />
              <button type="submit" className={styles.button}>Create Task</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}