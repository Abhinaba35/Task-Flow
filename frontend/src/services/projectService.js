import api from './api';

export const projectService = {
  async getAll() {
    const response = await api.get('/projects');
    return response.data;
  },
  
  async getById(id) {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },
  
  async create(data) {
    const response = await api.post('/projects', data);
    return response.data;
  },
  
  async update(id, data) {
    const response = await api.put(`/projects/${id}`, data);
    return response.data;
  },
  
  async delete(id) {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },
  
  async addMember(projectId, userId) {
    const response = await api.post(`/projects/${projectId}/members`, { userId });
    return response.data;
  },
  
  async removeMember(projectId, userId) {
    const response = await api.delete(`/projects/${projectId}/members`, { data: { userId } });
    return response.data;
  }
};