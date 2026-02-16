import api from './axiosInstance';

export const taskApi = {
  getTasks: (projectId, boardId, params) =>
    api.get(`/projects/${projectId}/boards/${boardId}/tasks`, { params }),
  createTask: (projectId, boardId, data) =>
    api.post(`/projects/${projectId}/boards/${boardId}/tasks`, data),
  getTask: (projectId, boardId, taskId) =>
    api.get(`/projects/${projectId}/boards/${boardId}/tasks/${taskId}`),
  updateTask: (projectId, boardId, taskId, data) =>
    api.patch(`/projects/${projectId}/boards/${boardId}/tasks/${taskId}`, data),
  deleteTask: (projectId, boardId, taskId) =>
    api.delete(`/projects/${projectId}/boards/${boardId}/tasks/${taskId}`),
  moveTask: (projectId, boardId, taskId, data) =>
    api.patch(`/projects/${projectId}/boards/${boardId}/tasks/${taskId}/move`, data),
  searchTasks: (projectId, params) =>
    api.get(`/projects/${projectId}/tasks/search`, { params }),
};
