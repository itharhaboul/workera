import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMeRequest, getAllUsersRequest } from '../../../services/userApi';
import { getProjectsRequest, createProjectRequest } from '../../../services/projectApi';
import { getColumnsRequest, createColumnRequest } from '../../../services/columnApi';
import { createTaskRequest, getTasksRequest, deleteTaskRequest, updateTaskRequest } from '../../../services/taskApi';
import { getProjectsMemberRequest, addProjectMemberRequest, updateProjectMemberRoleRequest } from '../../../services/projectMemberApi';
import type { User } from '../../../type/user';
import type { Project } from '../../../type/project';
import type { Column } from '../../../type/column';
import type { Task } from '../../../type/task';
import type { ProjectMember } from '../../../type/projectMember';
import TaskComments from './TaskComments'; // NOUVEAU
import TaskAttachments from './TaskAttachments'; // NOUVEAU
import ProjectActivity from './ProjectActivity'; // ACTIVITY LOG
import styles from './dashboard.module.css';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [columns, setColumns] = useState<Column[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);

  const [newProjectName, setNewProjectName] = useState('');
  const [newColumnName, setNewColumnName] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [deadline, setDeadline] = useState('');
  const [assignedToId, setAssignedToId] = useState('');

  const [newMemberEmail, setNewMemberEmail] = useState(''); // NOUVEAU : email au lieu de l'id
  const [newMemberRole, setNewMemberRole] = useState('MEMBER');
  const [memberError, setMemberError] = useState('');

  // NOUVEAU : modification complète d'une tâche
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null); // quelle tâche est en cours de modification
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState('MEDIUM');
  const [editDeadline, setEditDeadline] = useState('');
  const [editAssignedToId, setEditAssignedToId] = useState('');
  const [taskError, setTaskError] = useState(''); // NOUVEAU : message d'erreur des tâches (403, 400...)
//search data
  const [search, setSearch] = useState('');                    // ce que tu tapes
const [debouncedSearch, setDebouncedSearch] = useState('');  // ce qu'on envoie au backend
  // FILTERS : '' veut dire "pas de filtre"
  const [filterPriority, setFilterPriority] = useState('');
  const [filterColumn, setFilterColumn] = useState('');        // status = colonne de la tâche
  const [filterAssignee, setFilterAssignee] = useState('');    // id de la personne assignée
  const [filterDue, setFilterDue] = useState('');              // '', 'overdue' ou 'soon'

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
      setMembers([]);
      return;
    }
    setEditingTaskId(null); // NOUVEAU : on ferme le formulaire si on change de projet
    setTaskError('');       // NOUVEAU : on efface l'ancien message
    setSearch('');          // SEARCH : on vide la recherche quand on change de projet
    setDebouncedSearch(''); // SEARCH
    setFilterPriority('');  // FILTERS : on vide les filtres quand on change de projet
    setFilterColumn('');    // FILTERS
    setFilterAssignee('');  // FILTERS
    setFilterDue('');       // FILTERS
    getColumnsRequest(selectedProject).then(setColumns).catch((err) => console.error(err));
    // SEARCH : getTasksRequest a été déplacé dans l'effet des tâches (plus bas)
    getProjectsMemberRequest(selectedProject).then(setMembers).catch((err) => console.error(err));
  }, [selectedProject]);

  // SEARCH : le debounce. On attend 300 ms sans frappe avant d'envoyer la recherche.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer); // si on retape avant 300 ms, on annule l'ancien minuteur
  }, [search]);

  // SEARCH : les tâches sont rechargées quand le projet OU la recherche change
  useEffect(() => {
    if (!selectedProject) return;
    let cancelled = false; // ignore une réponse lente qui arriverait après une plus récente
    getTasksRequest(selectedProject, {
      search: debouncedSearch,
      priority: filterPriority,  // FILTERS
      columnId: filterColumn,    // FILTERS
      assignedToId: filterAssignee, // FILTERS
      due: filterDue,               // FILTERS
    })
      .then((result) => {
        if (!cancelled) setTasks(result);
      })
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, [selectedProject, debouncedSearch, filterPriority, filterColumn, filterAssignee, filterDue]); // FILTERS : relancer si un filtre change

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

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject || !newMemberEmail) return;
    setMemberError('');
    try {
      const newMember = await addProjectMemberRequest(selectedProject, newMemberEmail, newMemberRole); // NOUVEAU
      setMembers([...members, newMember]);
      setNewMemberEmail('');
      setNewMemberRole('MEMBER');
    } catch (err: any) {
      setMemberError(err.message);
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject || !columnId) return;
    setTaskError(''); // NOUVEAU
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
      setTaskError(err.message); // NOUVEAU : on affiche l'erreur au lieu de console.error
    }
  }

  async function handleDeleteTask(taskId: string) {
    setTaskError(''); // NOUVEAU
    try {
      await deleteTaskRequest(taskId);
      setTasks(tasks.filter((task) => task.id !== taskId));
    } catch (err: any) {
      setTaskError(err.message); // NOUVEAU : ex. "You can't delete this task"
    }
  }

  async function handleMoveTask(task: Task, newColumnId: string) {
    setTaskError(''); // NOUVEAU
    try {
      const updated = await updateTaskRequest(
        task.id, task.title, task.description, newColumnId, task.priority, task.deadline, task.assignedToId
      );
      setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err: any) {
      setTaskError(err.message); // NOUVEAU : ex. "You can't modify this task"
    }
  }

  // NOUVEAU : ouvrir le formulaire de modification, pré-rempli avec les valeurs actuelles
  function handleStartEdit(task: Task) {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(task.priority);
    setEditDeadline(task.deadline ? task.deadline.slice(0, 10) : ''); // "2026-11-20T00:00:00.000Z" -> "2026-11-20"
    setEditAssignedToId(task.assignedToId || '');
    setTaskError('');
  }

  // NOUVEAU
  function handleCancelEdit() {
    setEditingTaskId(null);
  }

  // NOUVEAU : sauvegarder la modification complète
  async function handleSaveEdit(e: React.FormEvent, task: Task) {
    e.preventDefault();
    setTaskError('');
    try {
      const updated = await updateTaskRequest(
        task.id, editTitle, editDescription, task.columnId, editPriority, editDeadline || null, editAssignedToId || null
      );
      setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
      setEditingTaskId(null);
    } catch (err: any) {
      setTaskError(err.message);
    }
  }

  // changer le role d'un membre
  async function handleChangeRole(targetUserId: string, role: string) {
    setMemberError('');
    try {
      const updated = await updateProjectMemberRoleRequest(selectedProject, targetUserId, role);
      setMembers(members.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err: any) {
      setMemberError(err.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  if (!user) return <p>Loading...</p>;
  const isOwner = projects.find((p) => p.id === selectedProject)?.ownerId === user.id;

  // NOUVEAU : mon rôle dans le projet sélectionné (isOwner d'abord, car les anciens projets n'ont pas de ligne OWNER)
  const myRole = isOwner ? 'OWNER' : members.find((m) => m.userId === user.id)?.role;
  const isManager = myRole === 'OWNER' || myRole === 'ADMIN';

  // NOUVEAU : même règle que updateTask dans le backend
  function canMoveTask(task: Task) {
    return isManager || task.userId === user.id || task.assignedToId === user.id;
  }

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
            <h2 className={styles.subtitle}>Members</h2>
            <ul className={styles.taskList}>
              {members.map((m) => (
                <li key={m.id} className={styles.taskItem}>
                  <span>{users.find((u) => u.id === m.userId)?.username || m.userId}</span>
                  {isOwner && m.role !== 'OWNER' ? (
                    <select value={m.role} onChange={(e) => handleChangeRole(m.userId, e.target.value)}>
                      <option value="MEMBER">MEMBER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  ) : (
                    <span>{m.role}</span>
                  )}
                </li>
              ))}
            </ul>

            <form onSubmit={handleAddMember} className={styles.form}>
              {/* NOUVEAU : champ email à la place du select de tous les utilisateurs */}
              <input
                type="email"
                placeholder="Member's email"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                className={styles.input}
                required
              />
              <select value={newMemberRole} onChange={(e) => setNewMemberRole(e.target.value)} className={styles.input}>
                <option value="MEMBER">MEMBER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <button type="submit" className={styles.button}>Add member</button>
              {memberError && <p>{memberError}</p>}
            </form>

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
            
            <div className={styles.form}>
              <input
                type="search"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.input}
              />
              {search && (
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    setSearch('');
                    setDebouncedSearch('');
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            {/* FILTERS : filtre par priorité et par status (colonne) */}
            <div className={styles.form}>
              <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className={styles.input}>
                <option value="">All priorities</option>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
              <select value={filterColumn} onChange={(e) => setFilterColumn(e.target.value)} className={styles.input}>
                <option value="">All statuses</option>
                {columns.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)} className={styles.input}>
                <option value="">All assignees</option>
                {members.map((m) => (
                  <option key={m.id} value={m.userId}>
                    {users.find((u) => u.id === m.userId)?.username || m.userId}
                  </option>
                ))}
              </select>
              <select value={filterDue} onChange={(e) => setFilterDue(e.target.value)} className={styles.input}>
                <option value="">Any deadline</option>
                <option value="overdue">Overdue</option>
                <option value="soon">Due soon (7 days)</option>
              </select>
              {(filterPriority || filterColumn || filterAssignee || filterDue) && (
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    setFilterPriority('');
                    setFilterColumn('');
                    setFilterAssignee('');
                    setFilterDue('');
                  }}
                >
                  Clear all filters
                </button>
              )}
            </div>

            {tasks.length === 0 && (debouncedSearch || filterPriority || filterColumn || filterAssignee || filterDue) && <p>No tasks found</p>}
            {/* NOUVEAU : message d'erreur des tâches (403, 400...) */}
            {taskError && <p>{taskError}</p>}

            <ul className={styles.taskList}>
              {tasks.map((task) =>
                editingTaskId === task.id ? (
                  // NOUVEAU : formulaire de modification (une seule tâche à la fois)
                  <li key={task.id} className={`${styles.taskItem} ${styles.taskItemEditing}`}>
                    <form onSubmit={(e) => handleSaveEdit(e, task)} className={`${styles.form} ${styles.editForm}`}>
                      <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={styles.input} required />
                      <input value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className={styles.input} required />
                      <select value={editPriority} onChange={(e) => setEditPriority(e.target.value)} className={styles.input}>
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                      </select>
                      <select value={editAssignedToId} onChange={(e) => setEditAssignedToId(e.target.value)} className={styles.input}>
                        <option value="">-- Assign to (optional) --</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>{u.username}</option>
                        ))}
                      </select>
                      <input type="date" value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} className={styles.input} />
                      <button type="submit" className={styles.button}>Save</button>
                      <button type="button" onClick={handleCancelEdit} className={styles.cancelButton}>Cancel</button>
                    </form>
                  </li>
                ) : (
                  <li key={task.id} className={styles.taskItem}>
                    <span>
                      <strong>{task.title}</strong> — {task.description} ({task.priority})
                      {task.deadline && <> — Deadline: {task.deadline.slice(0, 10)}</>}
                      {task.assignedToId && (
                        <> — Assigned to: {users.find((u) => u.id === task.assignedToId)?.username}</>
                      )}
                    </span>
                    {canMoveTask(task) ? (
                      <select value={task.columnId} onChange={(e) => handleMoveTask(task, e.target.value)}>
                        {columns.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    ) : (
                      // NOUVEAU : pas le droit de déplacer -> juste le nom de la colonne
                      <em>{columns.find((c) => c.id === task.columnId)?.name}</em>
                    )}
                    {canMoveTask(task) && <button onClick={() => handleStartEdit(task)}>Edit</button>}
                    <button onClick={() => handleDeleteTask(task.id)}>Delete</button>
                    {/* NOUVEAU : commentaires sous la tâche */}
                    <TaskComments taskId={task.id} currentUserId={user.id} isManager={isManager} />
                    {/* NOUVEAU : pièces jointes sous la tâche */}
                    <TaskAttachments taskId={task.id} />
                  </li>
                )
              )}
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

            {/* ACTIVITY LOG : journal d'activité du projet */}
            <h2 className={styles.subtitle}>Activity</h2>
            <ProjectActivity projectId={selectedProject} />
          </>
        )}
      </div>
    </div>
  );
}