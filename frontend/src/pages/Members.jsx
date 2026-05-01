import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { userService } from '../services/userService';
import { Mail, Shield, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Members() {
  const { user } = useAuthStore();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const users = await userService.getAll();
        setMembers(users);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load members');
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchMembers();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

  if (!user) return null;

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Members</h1>
        <p className="text-gray-600 mt-1">Manage users in your workspace</p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Name</th>
              <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Email</th>
              <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Role</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member._id} className="border-b border-gray-100 last:border-none">
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2 text-gray-900">
                    <User className="w-4 h-4 text-gray-500" />
                    <span>{member.name}</span>
                  </div>
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span>{member.email}</span>
                  </div>
                </td>
                <td className="py-3 px-2">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                    <Shield className="w-3 h-3" />
                    {member.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {members.length === 0 && (
          <p className="text-gray-500 text-center py-8">No members found</p>
        )}
      </div>
    </div>
  );
}
