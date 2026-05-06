import express from 'express';
import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
  approveQuestion,
} from '../controllers/questionController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getQuestions);
router.get('/:id', getQuestionById);

// Protected routes - create question
router.post('/', protect, authorize('admin', 'super_admin'), createQuestion);

// Protected routes - update/delete own questions
router.put('/:id', protect, updateQuestion);
router.delete('/:id', protect, deleteQuestion);

// Admin only - approve questions
router.put('/:id/approve', protect, authorize('admin', 'super_admin'), approveQuestion);

export default router;
