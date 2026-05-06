import express from 'express';
import {
  getUserAnalytics,
  getStrengthsAndWeaknesses,
  getLeaderboard,
  getPlacementReadinessScore,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Protected routes - user analytics
router.get('/user', protect, getUserAnalytics);
router.get('/strengths-weaknesses', protect, getStrengthsAndWeaknesses);
router.get('/placement-readiness', protect, getPlacementReadinessScore);

// Public leaderboard
router.get('/leaderboard', getLeaderboard);

export default router;
