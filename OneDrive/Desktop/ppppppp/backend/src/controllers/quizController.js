import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import { asyncHandler, ApiResponse, ApiError } from '../utils/apiResponse.js';

export const createQuiz = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    difficulty,
    type,
    questionIds,
    timeLimit,
    passingPercentage,
    companyId,
  } = req.body;

  if (!title || !category || !difficulty || !questionIds || questionIds.length === 0) {
    throw new ApiError(400, 'Please provide all required fields');
  }

  // Verify questions exist
  const questions = await Question.find({ _id: { $in: questionIds } });
  if (questions.length !== questionIds.length) {
    throw new ApiError(404, 'Some questions do not exist');
  }

  // Calculate difficulty distribution
  const difficultyDistribution = {
    easy: questions.filter((q) => q.difficulty === 'easy').length,
    medium: questions.filter((q) => q.difficulty === 'medium').length,
    hard: questions.filter((q) => q.difficulty === 'hard').length,
  };

  const quiz = await Quiz.create({
    title,
    description,
    category,
    difficulty,
    type: type || 'practice',
    questionIds,
    totalQuestions: questionIds.length,
    timeLimit,
    passingPercentage: passingPercentage || 50,
    difficultyDistribution,
    createdBy: req.user._id,
    companyId,
  });

  await quiz.populate('questionIds', 'title difficulty type');
  await quiz.populate('createdBy', 'firstName lastName');

  res.status(201).json(
    new ApiResponse(201, quiz, 'Quiz created successfully')
  );
});

export const getQuizzes = asyncHandler(async (req, res) => {
  const { category, type, companyId, isPublished = true, page = 1, limit = 10 } =
    req.query;

  const query = {};

  if (category) query.category = category;
  if (type) query.type = type;
  if (companyId) query.companyId = companyId;
  if (isPublished !== 'false') query.isPublished = true;

  const skip = (page - 1) * limit;

  const quizzes = await Quiz.find(query)
    .populate('questionIds', 'title difficulty type')
    .populate('createdBy', 'firstName lastName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Quiz.countDocuments(query);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        quizzes,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
      'Quizzes fetched successfully'
    )
  );
});

export const getQuizById = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id)
    .populate('questionIds')
    .populate('createdBy', 'firstName lastName');

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found');
  }

  res.status(200).json(
    new ApiResponse(200, quiz, 'Quiz fetched successfully')
  );
});

export const updateQuiz = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, questionIds, timeLimit, passingPercentage } =
    req.body;

  const quiz = await Quiz.findById(id);

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found');
  }

  if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this quiz');
  }

  if (title) quiz.title = title;
  if (description) quiz.description = description;
  if (timeLimit) quiz.timeLimit = timeLimit;
  if (passingPercentage) quiz.passingPercentage = passingPercentage;

  if (questionIds) {
    const questions = await Question.find({ _id: { $in: questionIds } });
    if (questions.length !== questionIds.length) {
      throw new ApiError(404, 'Some questions do not exist');
    }

    quiz.questionIds = questionIds;
    quiz.totalQuestions = questionIds.length;

    // Recalculate difficulty distribution
    quiz.difficultyDistribution = {
      easy: questions.filter((q) => q.difficulty === 'easy').length,
      medium: questions.filter((q) => q.difficulty === 'medium').length,
      hard: questions.filter((q) => q.difficulty === 'hard').length,
    };
  }

  await quiz.save();

  res.status(200).json(
    new ApiResponse(200, quiz, 'Quiz updated successfully')
  );
});

export const publishQuiz = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const quiz = await Quiz.findById(id);

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found');
  }

  if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to publish this quiz');
  }

  if (quiz.totalQuestions === 0) {
    throw new ApiError(400, 'Quiz must have at least one question');
  }

  quiz.isPublished = true;
  await quiz.save();

  res.status(200).json(
    new ApiResponse(200, quiz, 'Quiz published successfully')
  );
});

export const deleteQuiz = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const quiz = await Quiz.findById(id);

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found');
  }

  if (quiz.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this quiz');
  }

  await Quiz.findByIdAndDelete(id);

  res.status(200).json(
    new ApiResponse(200, {}, 'Quiz deleted successfully')
  );
});
