import api from './axiosInstance';

export const commentApi = {
  getComments: (taskId, params) => api.get(`/tasks/${taskId}/comments`, { params }),
  createComment: (taskId, data) => api.post(`/tasks/${taskId}/comments`, data),
  updateComment: (taskId, commentId, data) =>
    api.patch(`/tasks/${taskId}/comments/${commentId}`, data),
  deleteComment: (taskId, commentId) =>
    api.delete(`/tasks/${taskId}/comments/${commentId}`),
};
