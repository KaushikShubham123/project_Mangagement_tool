import api from './axiosInstance';

export const projectApi = {
  getProjects: (params) => api.get('/projects', { params }),
  createProject: (data) => api.post('/projects', data),
  getProject: (id) => api.get(`/projects/${id}`),
  updateProject: (id, data) => api.patch(`/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/projects/${id}`),
  inviteMember: (id, data) => api.post(`/projects/${id}/invite`, data),
  removeMember: (projectId, userId) => api.delete(`/projects/${projectId}/members/${userId}`),
  updateMemberRole: (projectId, userId, role) =>
    api.patch(`/projects/${projectId}/members/${userId}/role`, { role }),
};
