import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { userService } from '../services/userService';
import { connectSocket, disconnectSocket } from '../services/socket';
import TaskCard from '../components/TaskCard';
import { Plus, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Tasks() {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [draggingTaskId, setDraggingTaskId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    projectId: ''
  });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    projectId: '',
    assignedTo: ''
  });
  
  const fetchData = async () => {
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        taskService.getAll(filters),
        projectService.getAll()
      ]);
      setTasks(tasksRes);
      setProjects(projectsRes);
      
      if (user?.role === 'admin') {
        const usersRes = await userService.getAll();
        setUsers(usersRes);
      }
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  useEffect(() => {
    const socket = connectSocket();
    const onTaskEvent = () => fetchData();
    socket.on('taskCreated', onTaskEvent);
    socket.on('taskUpdated', onTaskEvent);
    socket.on('taskDeleted', onTaskEvent);

    return () => {
      socket.off('taskCreated', onTaskEvent);
      socket.off('taskUpdated', onTaskEvent);
      socket.off('taskDeleted', onTaskEvent);
      disconnectSocket();
    };
  }, [filters, user?.role]);
  
  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const newTask = await taskService.create(formData);
      setTasks([newTask, ...tasks]);
      toast.success('Task created successfully');
      setShowModal(false);
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        projectId: '',
        assignedTo: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
    }
  };
  
  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      const updated = await taskService.update(taskId, { status: newStatus });
      setTasks(tasks.map(t => t._id === taskId ? updated : t));
      toast.success('Task status updated');
    } catch (error) {
      toast.error('Failed to update task');
    }
  };
  
  const getStatusCount = (status) => {
    return tasks.filter(t => t.status === status).length;
  };

  const handleDragStart = (_, task) => {
    setDraggingTaskId(task._id);
  };

  const handleDropStatus = (status) => {
    if (!draggingTaskId) return;
    const draggedTask = tasks.find((task) => task._id === draggingTaskId);
    if (!draggedTask || draggedTask.status === status) {
      setDraggingTaskId(null);
      setDragOverStatus('');
      return;
    }

    handleUpdateTaskStatus(draggingTaskId, status);
    setDraggingTaskId(null);
    setDragOverStatus('');
  };

  const renderStatusColumn = (title, status) => (
    <div
      className={`card transition-colors ${
        dragOverStatus === status ? 'bg-primary-50 border-primary-200' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOverStatus(status);
      }}
      onDragLeave={() => setDragOverStatus('')}
      onDrop={() => handleDropStatus(status)}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
          {getStatusCount(status)}
        </span>
      </div>
      <div className="space-y-3 min-h-24">
        {tasks.filter((t) => t.status === status).map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            draggable
            onDragStart={handleDragStart}
            onStatusChange={(nextStatus) => handleUpdateTaskStatus(task._id, nextStatus)}
          />
        ))}
        {getStatusCount(status) === 0 && (
          <p className="text-gray-500 text-center py-4">No tasks</p>
        )}
      </div>
    </div>
  );
  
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
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>New Task</span>
        </button>
      </div>
      
      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center space-x-2 mb-3">
          <Filter className="w-5 h-5 text-gray-500" />
          <h3 className="font-medium text-gray-900">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            className="input-field"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          
          <select
            className="input-field"
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          
          <select
            className="input-field"
            value={filters.projectId}
            onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}
          >
            <option value="">All Projects</option>
            {projects.map(project => (
              <option key={project._id} value={project._id}>{project.name}</option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Task Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {renderStatusColumn('To Do', 'todo')}
        {renderStatusColumn('In Progress', 'in-progress')}
        {renderStatusColumn('Done', 'done')}
      </div>
      
      {/* Create Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-md w-full p-6 my-8">
            <h2 className="text-xl font-bold mb-4">Create New Task</h2>
            <form onSubmit={handleCreateTask}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="input-field"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project
                  </label>
                  <select
                    required
                    value={formData.projectId}
                    onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select Project</option>
                    {projects.map(project => (
                      <option key={project._id} value={project._id}>{project.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assign To
                  </label>
                  <select
                    required
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select Member</option>
                    {users.map(user => (
                      <option key={user._id} value={user._id}>{user.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button type="submit" className="flex-1 btn-primary">
                  Create Task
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