import Task from '../models/Task.js';
import Project from '../models/Project.js';

const hasMember = (members, userId) =>
  members.some((member) => member.toString() === userId.toString());

export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, projectId, assignedTo } = req.body;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Check if user has access to this project
    if (req.user.role !== 'admin' && !hasMember(project.members, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Check if assigned user is a member of the project
    if (!hasMember(project.members, assignedTo)) {
      return res.status(400).json({ message: 'Assigned user must be a project member' });
    }
    
    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      project: projectId,
      assignedTo,
      createdBy: req.user._id
    });
    
    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email');
    
    // Emit socket event for real-time updates
    req.io.emit('taskCreated', populatedTask);
    
    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const { projectId, status, priority, assignedTo } = req.query;
    let query = {};
    
    if (projectId) {
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check access
      if (req.user.role !== 'admin' && !hasMember(project.members, req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      query.project = projectId;
    }
    
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    
    // If user is not admin, only show tasks assigned to them or their projects
    if (req.user.role !== 'admin' && !projectId) {
      const userProjects = await Project.find({ members: req.user._id }).select('_id');
      const projectIds = userProjects.map(p => p._id);
      query.$or = [{ project: { $in: projectIds } }, { assignedTo: req.user._id }];
    }
    
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1 });
    
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    const project = await Project.findById(task.project);
    if (req.user.role !== 'admin' && !hasMember(project.members, req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    const project = await Project.findById(task.project);
    const isAdmin = req.user.role === 'admin';
    const isAssignee = task.assignedTo.toString() === req.user._id.toString();
    const isCreator = task.createdBy.toString() === req.user._id.toString();
    
    // Members can only update status of tasks assigned to them
    if (!isAdmin && !isAssignee && !isCreator) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // If not admin, restrict updates to status only
    if (!isAdmin && !isCreator) {
      const allowedUpdates = ['status'];
      const updates = Object.keys(req.body);
      const isValidOperation = updates.every(update => allowedUpdates.includes(update));
      
      if (!isValidOperation) {
        return res.status(400).json({ message: 'Invalid updates. Members can only update status.' });
      }
    }
    
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('assignedTo', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email');
    
    // Emit socket event
    req.io.emit('taskUpdated', updatedTask);
    
    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    const project = await Project.findById(task.project);
    
    // Only admin or project owner can delete tasks
    if (req.user.role !== 'admin' && project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    await task.deleteOne();
    
    req.io.emit('taskDeleted', req.params.id);
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getUserTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1 });
    
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};