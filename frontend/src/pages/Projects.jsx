import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { projectService } from '../services/projectService';
import { userService } from '../services/userService';
import ProjectCard from '../components/ProjectCard';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Projects() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    members: []
  });
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    try {
      const [projectsRes, usersRes] = await Promise.all([
        projectService.getAll(),
        user?.role === 'admin' ? userService.getAll() : Promise.resolve([])
      ]);
      setProjects(projectsRes);
      setUsers(usersRes);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const newProject = await projectService.create(formData);
      setProjects([newProject, ...projects]);
      toast.success('Project created successfully');
      setShowModal(false);
      setFormData({ name: '', description: '', members: [] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create project');
    }
  };
  
  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      await projectService.delete(projectId);
      setProjects(projects.filter(p => p._id !== projectId));
      toast.success('Project deleted successfully');
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        {user?.role === 'admin' && (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Project</span>
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => (
          <div key={project._id} className="relative group">
            <ProjectCard project={project} />
            {user?.role === 'admin' && (
              <button
                onClick={() => handleDeleteProject(project._id)}
                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-red-100 rounded-full hover:bg-red-200"
              >
                <X className="w-4 h-4 text-red-600" />
              </button>
            )}
          </div>
        ))}
      </div>
      
      {projects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No projects yet</p>
          {user?.role === 'admin' && (
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
            >
              Create your first project
            </button>
          )}
        </div>
      )}
      
      {/* Create Project Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Create New Project</h2>
            <form onSubmit={handleCreateProject}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    required
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                {users.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Add Members
                    </label>
                    <select
                      multiple
                      className="input-field"
                      value={formData.members}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        members: Array.from(e.target.selectedOptions, option => option.value)
                      })}
                    >
                      {users.map(u => (
                        <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
                  </div>
                )}
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button type="submit" className="flex-1 btn-primary">
                  Create Project
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}