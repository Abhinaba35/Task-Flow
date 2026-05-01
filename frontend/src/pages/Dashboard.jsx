import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { isAfter } from 'date-fns';
import { CheckCircle, Clock, AlertCircle, FolderKanban } from 'lucide-react';
import TaskCard from '../components/TaskCard';
import toast from 'react-hot-toast';
import { connectSocket, disconnectSocket } from '../services/socket';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    overdue: 0
  });
  
  const fetchDashboardData = async () => {
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        taskService.getMyTasks(),
        projectService.getAll()
      ]);
      
      setTasks(tasksRes);
      setProjects(projectsRes);
      
      const now = new Date();
      const todoCount = tasksRes.filter(t => t.status === 'todo').length;
      const inProgressCount = tasksRes.filter(t => t.status === 'in-progress').length;
      const doneCount = tasksRes.filter(t => t.status === 'done').length;
      const overdueCount = tasksRes.filter(t => 
        t.status !== 'done' && isAfter(now, new Date(t.dueDate))
      ).length;
      
      setStats({
        total: tasksRes.length,
        todo: todoCount,
        inProgress: inProgressCount,
        done: doneCount,
        overdue: overdueCount
      });
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const socket = connectSocket();
    const onTaskEvent = () => fetchDashboardData();
    socket.on('taskCreated', onTaskEvent);
    socket.on('taskUpdated', onTaskEvent);
    socket.on('taskDeleted', onTaskEvent);

    return () => {
      socket.off('taskCreated', onTaskEvent);
      socket.off('taskUpdated', onTaskEvent);
      socket.off('taskDeleted', onTaskEvent);
      disconnectSocket();
    };
  }, []);
  
  const groupedTasks = {
    todo: tasks.filter(t => t.status === 'todo'),
    'in-progress': tasks.filter(t => t.status === 'in-progress'),
    done: tasks.filter(t => t.status === 'done')
  };
  
  const statCards = [
    { label: 'Total Tasks', value: stats.total, icon: CheckCircle, color: 'bg-blue-500' },
    { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Overdue', value: stats.overdue, icon: AlertCircle, color: 'bg-red-500' },
    { label: 'Projects', value: projects.length, icon: FolderKanban, color: 'bg-green-500' }
  ];
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.name}! 👋</h1>
        <p className="text-primary-100">Here's what's happening with your tasks today.</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Tasks by Status */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Tasks</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">To Do</h3>
              <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                {groupedTasks.todo.length}
              </span>
            </div>
            <div className="space-y-3">
              {groupedTasks.todo.slice(0, 3).map(task => (
                <TaskCard key={task._id} task={task} />
              ))}
              {groupedTasks.todo.length === 0 && (
                <p className="text-gray-500 text-center py-4">No tasks in To Do</p>
              )}
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">In Progress</h3>
              <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                {groupedTasks['in-progress'].length}
              </span>
            </div>
            <div className="space-y-3">
              {groupedTasks['in-progress'].slice(0, 3).map(task => (
                <TaskCard key={task._id} task={task} />
              ))}
              {groupedTasks['in-progress'].length === 0 && (
                <p className="text-gray-500 text-center py-4">No tasks in progress</p>
              )}
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Done</h3>
              <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                {groupedTasks.done.length}
              </span>
            </div>
            <div className="space-y-3">
              {groupedTasks.done.slice(0, 3).map(task => (
                <TaskCard key={task._id} task={task} />
              ))}
              {groupedTasks.done.length === 0 && (
                <p className="text-gray-500 text-center py-4">No completed tasks</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}