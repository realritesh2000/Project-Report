import express from 'express';
import {
  submitQuiz,
  getQuizResponse,
  getStudentResponses,
  getPendingEvaluations,
  evaluateSubjectiveAnswer,
  getQuizAnalytics,
} from '../controllers/quizResponseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Student routes
router.post('/submit', protect, authorize('student'), submitQuiz);
router.get('/my-responses', protect, authorize('student'), getStudentResponses);
router.get('/:id', protect, getQuizResponse);

// Admin routes - evaluation
router.get('/pending/evaluations', protect, authorize('admin', 'super_admin'), getPendingEvaluations);
router.put('/:responseId/evaluate', protect, authorize('admin', 'super_admin'), evaluateSubjectiveAnswer);

// Analytics
router.get('/:quizId/analytics', protect, authorize('admin', 'super_admin'), getQuizAnalytics);

export default router;
