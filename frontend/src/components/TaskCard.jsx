import React from 'react';
import { formatDistanceToNow, isAfter } from 'date-fns';
import { Calendar, User } from 'lucide-react';

const priorityColors = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-red-100 text-red-700'
};

const statusColors = {
  'todo': 'bg-gray-100 text-gray-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  'done': 'bg-green-100 text-green-700'
};

export default function TaskCard({ task, onClick, draggable = false, onDragStart }) {
  const isOverdue = task.status !== 'done' && isAfter(new Date(), new Date(task.dueDate));
  
  return (
    <div 
      onClick={onClick}
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, task)}
      className={`card cursor-pointer hover:shadow-md transition-all duration-200 ${
        draggable ? 'active:cursor-grabbing' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-md font-semibold text-gray-900">{task.title}</h3>
        <div className="flex space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[task.status]}`}>
            {task.status}
          </span>
        </div>
      </div>
      
      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{task.description}</p>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2 text-gray-500">
            <User className="w-4 h-4" />
            <span>{task.assignedTo?.name}</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-500">
            <Calendar className="w-4 h-4" />
            <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
              {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
            </span>
          </div>
        </div>
        
        <div className="text-xs text-gray-400">
          Project: {task.project?.name}
        </div>
      </div>
    </div>
  );
}