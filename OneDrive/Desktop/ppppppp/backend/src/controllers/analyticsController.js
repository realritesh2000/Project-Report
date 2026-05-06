import Performance from '../models/Performance.js';
import QuizResponse from '../models/QuizResponse.js';
import User from '../models/User.js';
import Leaderboard from '../models/Leaderboard.js';
import { asyncHandler, ApiResponse, ApiError } from '../utils/apiResponse.js';

export const getUserAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, metric = 'all_time' } = req.query;

  const query = { studentId: req.user._id };

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const performances = await Performance.find(query).sort({ date: -1 });

  // Calculate comprehensive analytics
  const totalQuizzes = performances.reduce(
    (sum, p) => sum + (p.dailyStats?.quizzesTaken || 0),
    0
  );
  const totalCorrect = performances.reduce(
    (sum, p) => sum + (p.cumulativeStats?.totalCorrect || 0),
    0
  );
  const totalQuestions = performances.reduce(
    (sum, p) => sum + (p.cumulativeStats?.totalQuestionsAnswered || 0),
    0
  );

  const analytics = {
    overallAccuracy: totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0,
    totalQuizzesTaken: totalQuizzes,
    placementReadinessScore:
      performances[0]?.cumulativeStats?.placementReadinessScore || 0,
    topicWisePerformance: {
      aptitude:
        performances.reduce(
          (sum, p) => sum + (p.dailyStats?.topicWisePerformance?.aptitude || 0),
          0
        ) / Math.max(performances.length, 1),
      reasoning:
        performances.reduce(
          (sum, p) => sum + (p.dailyStats?.topicWisePerformance?.reasoning || 0),
          0
        ) / Math.max(performances.length, 1),
      coding:
        performances.reduce(
          (sum, p) => sum + (p.dailyStats?.topicWisePerformance?.coding || 0),
          0
        ) / Math.max(performances.length, 1),
      technical:
        performances.reduce(
          (sum, p) => sum + (p.dailyStats?.topicWisePerformance?.technical || 0),
          0
        ) / Math.max(performances.length, 1),
    },
    dailyTrend: performances.map((p) => ({
      date: p.date,
      accuracy: p.dailyStats?.averagePercentage || 0,
      quizzesTaken: p.dailyStats?.quizzesTaken || 0,
    })),
    companySpecificScores:
      performances[0]?.companySpecificScores || [],
  };

  res.status(200).json(
    new ApiResponse(200, analytics, 'Analytics fetched successfully')
  );
});

export const getStrengthsAndWeaknesses = asyncHandler(async (req, res) => {
  const responses = await QuizResponse.find({
    studentId: req.user._id,
  }).populate('answers.questionId');

  const categoryPerformance = {};

  responses.forEach((response) => {
    response.answers.forEach((answer) => {
      const category = answer.questionId.category;

      if (!categoryPerformance[category]) {
        categoryPerformance[category] = {
          total: 0,
          correct: 0,
          incorrect: 0,
        };
      }

      categoryPerformance[category].total += 1;

      if (answer.isCorrect) {
        categoryPerformance[category].correct += 1;
      } else {
        categoryPerformance[category].incorrect += 1;
      }
    });
  });

  const categoryStats = Object.entries(categoryPerformance).map(
    ([category, stats]) => ({
      category,
      accuracy: (stats.correct / stats.total) * 100,
      ...stats,
    })
  );

  const strengths = categoryStats
    .filter((s) => s.accuracy >= 70)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 3);

  const weaknesses = categoryStats
    .filter((s) => s.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 3);

  res.status(200).json(
    new ApiResponse(
      200,
      { strengths, weaknesses, categoryStats },
      'Strengths and weaknesses analysis fetched successfully'
    )
  );
});

export const getLeaderboard = asyncHandler(async (req, res) => {
  const { period = 'all_time', metric = 'score', limit = 10 } = req.query;

  let leaderboard = await Leaderboard.findOne({
    period,
    metric,
  });

  if (!leaderboard) {
    // Generate leaderboard if not cached
    const query = {};

    if (period === 'daily') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query.submittedAt = { $gte: today };
    } else if (period === 'weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query.submittedAt = { $gte: weekAgo };
    } else if (period === 'monthly') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      query.submittedAt = { $gte: monthAgo };
    }

    const responses = await QuizResponse.find(query)
      .populate('studentId', 'firstName lastName performanceSummary')
      .sort({ percentage: -1 })
      .limit(parseInt(limit));

    const rankings = responses.map((r, index) => ({
      rank: index + 1,
      studentId: r.studentId._id,
      studentName: `${r.studentId.firstName} ${r.studentId.lastName}`,
      score: r.percentage,
      quizzesTaken: 1,
      accuracy: r.accuracyMetric,
      streakDays: r.studentId.performanceSummary?.currentStreak || 0,
      badges: r.studentId.badges?.length || 0,
    }));

    leaderboard = new Leaderboard({
      period,
      metric,
      rankings,
      lastUpdated: new Date(),
    });

    await leaderboard.save();
  }

  res.status(200).json(
    new ApiResponse(200, leaderboard, 'Leaderboard fetched successfully')
  );
});

export const getPlacementReadinessScore = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const responses = await QuizResponse.find({ studentId: req.user._id });

  const averageAccuracy =
    responses.reduce((sum, r) => sum + r.percentage, 0) / Math.max(responses.length, 1);

  const quizTakenPercentage = Math.min(
    (responses.length / 50) * 100,
    100
  );

  const performanceSummary = user.performanceSummary;

  // Placement readiness score = 40% accuracy + 30% consistency + 20% breadth + 10% performance trend
  const placementReadinessScore =
    averageAccuracy * 0.4 +
    (performanceSummary.currentStreak > 7 ? 100 : (performanceSummary.currentStreak / 7) * 100) * 0.3 +
    quizTakenPercentage * 0.2 +
    (performanceSummary.averageScore > 75 ? 100 : performanceSummary.averageScore) * 0.1;

  // Update user's placement readiness score
  user.performanceSummary.placementReadinessScore =
    Math.min(placementReadinessScore, 100);
  await user.save();

  res.status(200).json(
    new ApiResponse(
      200,
      {
        placementReadinessScore: Math.min(placementReadinessScore, 100),
        breakdown: {
          accuracy: averageAccuracy,
          consistency: (performanceSummary.currentStreak / 7) * 100,
          breadth: quizTakenPercentage,
          performance: performanceSummary.averageScore,
        },
        recommendation: placementReadinessScore >= 75 ? 'Ready for placement' : 'Needs improvement',
      },
      'Placement readiness score calculated successfully'
    )
  );
});
