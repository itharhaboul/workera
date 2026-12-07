import express from 'express';
import cors from 'cors';
import authRoutes from '../src/routes/authRoute';
import userRoutes from '../src/routes/userRoute';
import taskRoutes from './routes/taskRoute';
import projectRoutes from './routes/projectRoute';
import columnRoutes from './routes/columnRoute';
import projectMemberRoutes from './routes/projectMemberRoute';
import taskCommentsRouter from './routes/commentRoute';
import attachmentRoutes from './routes/attachmentRoute';
import activityRoutes from './routes/activityRoute';


const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use('/api/tasks', taskRoutes);  
app.use('/api/projects', projectRoutes);
app.use('/api/columns', columnRoutes);
app.use('/api/projects', projectMemberRoutes);
app.use('/api', taskCommentsRouter);
app.use('/api/tasks', attachmentRoutes);  app.use('/api/projects', activityRoutes);

export default app;