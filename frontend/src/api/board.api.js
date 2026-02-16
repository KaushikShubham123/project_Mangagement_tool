import api from './axiosInstance';

export const boardApi = {
  getBoards: (projectId) => api.get(`/projects/${projectId}/boards`),
  createBoard: (projectId, data) => api.post(`/projects/${projectId}/boards`, data),
  getBoard: (projectId, boardId) => api.get(`/projects/${projectId}/boards/${boardId}`),
  updateBoard: (projectId, boardId, data) =>
    api.patch(`/projects/${projectId}/boards/${boardId}`, data),
  deleteBoard: (projectId, boardId) =>
    api.delete(`/projects/${projectId}/boards/${boardId}`),
};
