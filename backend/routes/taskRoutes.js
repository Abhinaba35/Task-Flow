import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getUserTasks
} from '../controllers/taskController.js';

const router = express.Router();

router.use(protect); // All routes require authentication

router.route('/')
  .get(getTasks)
  .post(createTask);

router.get('/my-tasks', getUserTasks);
router.route('/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(deleteTask);

export default router;