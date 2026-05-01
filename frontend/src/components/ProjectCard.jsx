import React from 'react';
import { Users, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function ProjectCard({ project, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="card cursor-pointer hover:shadow-md transition-shadow duration-200"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          project.status === 'active' ? 'bg-green-100 text-green-700' :
          project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {project.status}
        </span>
      </div>
      
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{project.description}</p>
      
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4" />
          <span>{project.members?.length || 0} members</span>
        </div>
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4" />
          <span>{formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}</span>
        </div>
      </div>
    </div>
  );
}