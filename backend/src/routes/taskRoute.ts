import { Router } from 'express';
import { verificationAuth} from '../middleware/verificationAuth';
import { createTaskController, deleteTaskController, getTasksController,updateTaskController} from '../controllers/taskController';
import { updateTask } from '../services/taskService';


const router = Router();

router.post('/', verificationAuth, createTaskController);
router.get('/', verificationAuth, getTasksController);
router.patch('/:id',verificationAuth,updateTaskController);
router.delete("/:id",verificationAuth,deleteTaskController);

export default router;