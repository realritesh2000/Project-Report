import QuizResponse from '../models/QuizResponse.js';
import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import User from '../models/User.js';
import Performance from '../models/Performance.js';
import { asyncHandler, ApiResponse, ApiError } from '../utils/apiResponse.js';

export const submitQuiz = asyncHandler(async (req, res) => {
  const { quizId, answers } = req.body;

  if (!quizId || !answers) {
    throw new ApiError(400, 'Please provide quiz ID and answers');
  }

  const quiz = await Quiz.findById(quizId).populate('questionIds');
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found');
  }

  // Process and grade answers
  let totalScore = 0;
  let obtainedScore = 0;
  let correctCount = 0;
  const processedAnswers = [];

  for (const answer of answers) {
    const question = quiz.questionIds.find(
      (q) => q._id.toString() === answer.questionId.toString()
    );

    if (!question) {
      throw new ApiError(404, `Question ${answer.questionId} not found`);
    }

    totalScore += 1;

    const processedAnswer = {
      questionId: question._id,
      studentAnswer: answer.studentAnswer,
      timeSpentSeconds: answer.timeSpentSeconds || 0,
      voiceTranscript: answer.voiceTranscript,
      voiceUrl: answer.voiceUrl,
    };

    // Auto-grading for MCQ
    if (question.type === 'mcq') {
      const correctOption = question.options.find((opt) => opt.isCorrect);
      processedAnswer.isCorrect =
        answer.studentAnswer === correctOption.text;

      if (processedAnswer.isCorrect) {
        obtainedScore += 1;
        correctCount += 1;
      }

      processedAnswer.evaluationStatus = 'auto_graded';
    }
    // Pending evaluation for subjective/voice
    else {
      processedAnswer.isCorrect = null;
      processedAnswer.evaluationStatus = 'pending_manual';

      if (answer.keywordsMatched) {
        processedAnswer.keywordsMatched = answer.keywordsMatched;
      }
    }

    processedAnswers.push(processedAnswer);
  }

  const percentage = (obtainedScore / totalScore) * 100;
  const timeSpentSeconds = answers.reduce(
    (sum, a) => sum + (a.timeSpentSeconds || 0),
    0
  );

  const quizResponse = await QuizResponse.create({
    studentId: req.user._id,
    quizId,
    answers: processedAnswers,
    totalScore,
    obtainedScore,
    percentage,
    timeSpentSeconds,
    speedMetric: (processedAnswers.length / (timeSpentSeconds / 60)) || 0,
    accuracyMetric: (correctCount / processedAnswers.length) * 100,
    submittedAt: new Date(),
  });

  // Update user performance summary
  const user = await User.findById(req.user._id);
  user.performanceSummary.totalQuizzesTaken += 1;
  user.performanceSummary.averageScore =
    (user.performanceSummary.averageScore * (user.performanceSummary.totalQuizzesTaken - 1) +
      percentage) /
    user.performanceSummary.totalQuizzesTaken;
  await user.save();

  // Create/update performance record
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await Performance.findOneAndUpdate(
    { studentId: req.user._id, date: today },
    {
      $inc: {
        'dailyStats.quizzesTaken': 1,
        'dailyStats.totalScore': obtainedScore,
        'cumulativeStats.totalQuestionsAnswered': processedAnswers.length,
        'cumulativeStats.totalCorrect': correctCount,
        'cumulativeStats.completedQuizzes': 1,
      },
    },
    { upsert: true, new: true }
  );

  await quizResponse.populate('quizId', 'title');

  res.status(201).json(
    new ApiResponse(
      201,
      quizResponse,
      'Quiz submitted successfully'
    )
  );
});

export const getQuizResponse = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const quizResponse = await QuizResponse.findById(id)
    .populate('studentId', 'firstName lastName email')
    .populate('quizId', 'title category')
    .populate('answers.questionId');

  if (!quizResponse) {
    throw new ApiError(404, 'Quiz response not found');
  }

  // Authorization check
  if (
    quizResponse.studentId._id.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Not authorized to view this response');
  }

  res.status(200).json(
    new ApiResponse(200, quizResponse, 'Quiz response fetched successfully')
  );
});

export const getStudentResponses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const skip = (page - 1) * limit;

  const responses = await QuizResponse.find({ studentId: req.user._id })
    .populate('quizId', 'title category')
    .sort({ submittedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await QuizResponse.countDocuments({ studentId: req.user._id });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        responses,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      'Quiz responses fetched successfully'
    )
  );
});

export const getPendingEvaluations = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const skip = (page - 1) * limit;

  const responses = await QuizResponse.find({
    'answers.evaluationStatus': 'pending_manual',
  })
    .populate('studentId', 'firstName lastName email')
    .populate('quizId', 'title')
    .sort({ submittedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await QuizResponse.countDocuments({
    'answers.evaluationStatus': 'pending_manual',
  });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        responses,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      'Pending evaluations fetched successfully'
    )
  );
});

export const evaluateSubjectiveAnswer = asyncHandler(async (req, res) => {
  const { responseId, answerIndex, score, feedback } = req.body;

  if (score === undefined || score < 0 || score > 10) {
    throw new ApiError(400, 'Please provide valid score (0-10)');
  }

  const quizResponse = await QuizResponse.findById(responseId);
  if (!quizResponse) {
    throw new ApiError(404, 'Quiz response not found');
  }

  const answer = quizResponse.answers[answerIndex];
  if (!answer) {
    throw new ApiError(404, 'Answer not found');
  }

  answer.isCorrect = score >= 5; // Passing score is 5/10
  answer.evaluationStatus = 'manually_graded';
  answer.evaluatedBy = req.user._id;
  answer.evaluatedAt = new Date();
  answer.manualScore = score;
  if (feedback) answer.evaluationFeedback = feedback;

  await quizResponse.save();

  res.status(200).json(
    new ApiResponse(200, quizResponse, 'Answer evaluated successfully')
  );
});

export const getQuizAnalytics = asyncHandler(async (req, res) => {
  const { quizId } = req.params;

  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found');
  }

  const responses = await QuizResponse.find({ quizId });

  const analytics = {
    totalAttempts: responses.length,
    averageScore:
      responses.reduce((sum, r) => sum + r.percentage, 0) / responses.length || 0,
    passingRate:
      (responses.filter((r) => r.percentage >= quiz.passingPercentage).length /
        responses.length) *
        100 || 0,
    averageTime:
      responses.reduce((sum, r) => sum + (r.timeSpentSeconds || 0), 0) /
        responses.length || 0,
    difficultyBreakdown: {
      easy: responses.filter((r) => r.percentage > 80).length,
      medium: responses.filter((r) => r.percentage >= 50 && r.percentage <= 80)
        .length,
      hard: responses.filter((r) => r.percentage < 50).length,
    },
  };

  res.status(200).json(
    new ApiResponse(200, analytics, 'Quiz analytics fetched successfully')
  );
});
