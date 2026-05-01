import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMemberToProject,
  removeMemberFromProject
} from '../controllers/projectController.js';

const router = express.Router();

router.use(protect); // All routes require authentication

router.route('/')
  .get(getProjects)
  .post(adminOnly, createProject);

router.route('/:id')
  .get(getProjectById)
  .put(updateProject)
  .delete(adminOnly, deleteProject);

router.post('/:id/members', addMemberToProject);
router.delete('/:id/members', removeMemberFromProject);

export default router;