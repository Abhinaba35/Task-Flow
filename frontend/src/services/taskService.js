import api from './api';

export const taskService = {
  async getAll(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/tasks${params ? `?${params}` : ''}`);
    return response.data;
  },
  
  async getById(id) {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },
  
  async getMyTasks() {
    const response = await api.get('/tasks/my-tasks');
    return response.data;
  },
  
  async create(data) {
    const response = await api.post('/tasks', data);
    return response.data;
  },
  
  async update(id, data) {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data;
  },
  
  async delete(id) {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  }
};