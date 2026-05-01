import Project from '../models/Project.js';
import User from '../models/User.js';
import Task from '../models/Task.js';

export const createProject = async (req, res, next) => {
  try {
    const { name, description, members } = req.body;
    
    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: members || [req.user._id]
    });
    
    // Add project to members' projects array
    await User.updateMany(
      { _id: { $in: project.members } },
      { $push: { projects: project._id } }
    );
    
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    let projects;
    
    if (req.user.role === 'admin') {
      projects = await Project.find()
        .populate('owner', 'name email')
        .populate('members', 'name email');
    } else {
      projects = await Project.find({ members: req.user._id })
        .populate('owner', 'name email')
        .populate('members', 'name email');
    }
    
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email');
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Check if user has access
    if (req.user.role !== 'admin' && !project.members.some(m => m._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Only admin or project owner can update
    if (req.user.role !== 'admin' && project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Only admin can delete
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    
    // Delete all tasks associated with this project
    await Task.deleteMany({ project: project._id });
    
    // Remove project from members' projects array
    await User.updateMany(
      { projects: project._id },
      { $pull: { projects: project._id } }
    );
    
    await project.deleteOne();
    
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const addMemberToProject = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Only admin or project owner can add members
    if (req.user.role !== 'admin' && project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (!project.members.includes(userId)) {
      project.members.push(userId);
      await project.save();
      
      user.projects.push(project._id);
      await user.save();
    }
    
    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email')
      .populate('members', 'name email');
    
    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};

export const removeMemberFromProject = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Only admin or project owner can remove members
    if (req.user.role !== 'admin' && project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    project.members = project.members.filter(m => m.toString() !== userId);
    await project.save();
    
    // Remove project from user's projects array
    await User.updateOne(
      { _id: userId },
      { $pull: { projects: project._id } }
    );
    
    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email')
      .populate('members', 'name email');
    
    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};