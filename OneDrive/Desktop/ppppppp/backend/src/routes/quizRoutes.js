import express from 'express';
import {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  publishQuiz,
  deleteQuiz,
} from '../controllers/quizController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getQuizzes);
router.get('/:id', getQuizById);

// Protected routes - create quiz
router.post('/', protect, authorize('admin', 'super_admin'), createQuiz);

// Protected routes - update/delete own quizzes
router.put('/:id', protect, updateQuiz);
router.put('/:id/publish', protect, publishQuiz);
router.delete('/:id', protect, deleteQuiz);

export default router;
