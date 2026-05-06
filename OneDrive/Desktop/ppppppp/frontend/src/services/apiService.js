import apiClient from './apiClient.js';

export const authService = {
  signup: (userData) => apiClient.post('/auth/signup', userData),
  login: (credentials) => apiClient.post('/auth/login', credentials),
  getProfile: () => apiClient.get('/auth/profile'),
  updateProfile: (userData) => apiClient.put('/auth/profile', userData),
  changePassword: (passwordData) => apiClient.put('/auth/change-password', passwordData),
  logout: () => apiClient.post('/auth/logout'),
};

export const quizService = {
  getQuizzes: (params) => apiClient.get('/quizzes', { params }),
  getQuizById: (id) => apiClient.get(`/quizzes/${id}`),
  createQuiz: (quizData) => apiClient.post('/quizzes', quizData),
  updateQuiz: (id, quizData) => apiClient.put(`/quizzes/${id}`, quizData),
  publishQuiz: (id) => apiClient.put(`/quizzes/${id}/publish`),
  deleteQuiz: (id) => apiClient.delete(`/quizzes/${id}`),
};

export const questionService = {
  getQuestions: (params) => apiClient.get('/questions', { params }),
  getQuestionById: (id) => apiClient.get(`/questions/${id}`),
  createQuestion: (questionData) => apiClient.post('/questions', questionData),
  updateQuestion: (id, questionData) => apiClient.put(`/questions/${id}`, questionData),
  deleteQuestion: (id) => apiClient.delete(`/questions/${id}`),
  approveQuestion: (id, status) => apiClient.put(`/questions/${id}/approve`, { approvalStatus: status }),
};

export const quizResponseService = {
  submitQuiz: (responseData) => apiClient.post('/quiz-responses/submit', responseData),
  getResponse: (id) => apiClient.get(`/quiz-responses/${id}`),
  getStudentResponses: (params) => apiClient.get('/quiz-responses/my-responses', { params }),
  getPendingEvaluations: (params) => apiClient.get('/quiz-responses/pending/evaluations', { params }),
  evaluateAnswer: (responseId, evaluationData) =>
    apiClient.put(`/quiz-responses/${responseId}/evaluate`, evaluationData),
  getQuizAnalytics: (quizId) => apiClient.get(`/quiz-responses/${quizId}/analytics`),
};

export const analyticsService = {
  getUserAnalytics: (params) => apiClient.get('/analytics/user', { params }),
  getStrengthsWeaknesses: () => apiClient.get('/analytics/strengths-weaknesses'),
  getLeaderboard: (params) => apiClient.get('/analytics/leaderboard', { params }),
  getPlacementReadiness: () => apiClient.get('/analytics/placement-readiness'),
};
