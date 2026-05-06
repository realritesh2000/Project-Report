import Question from '../models/Question.js';
import { asyncHandler, ApiResponse, ApiError } from '../utils/apiResponse.js';

export const createQuestion = asyncHandler(async (req, res) => {
  const { title, description, category, difficulty, type, options, expectedKeywords, evaluationGuidelines } =
    req.body;

  if (!title || !description || !category || !difficulty || !type) {
    throw new ApiError(400, 'Please provide all required fields');
  }

  const questionData = {
    title,
    description,
    category,
    difficulty,
    type,
    createdBy: req.user._id,
  };

  if (type === 'mcq' && options) {
    questionData.options = options;
  }

  if ((type === 'subjective' || type === 'voice') && expectedKeywords) {
    questionData.expectedKeywords = expectedKeywords;
    questionData.evaluationGuidelines = evaluationGuidelines;
  }

  const question = await Question.create(questionData);

  res.status(201).json(
    new ApiResponse(201, question, 'Question created successfully')
  );
});

export const getQuestions = asyncHandler(async (req, res) => {
  const { category, difficulty, type, companyId, page = 1, limit = 10 } = req.query;

  const query = { approvalStatus: 'approved' };

  if (category) query.category = category;
  if (difficulty) query.difficulty = difficulty;
  if (type) query.type = type;
  if (companyId) query.companyId = companyId;

  const skip = (page - 1) * limit;

  const questions = await Question.find(query)
    .populate('createdBy', 'firstName lastName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Question.countDocuments(query);

  res.status(200).json(
    new ApiResponse(
      200,
      { questions, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
      'Questions fetched successfully'
    )
  );
});

export const getQuestionById = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id).populate(
    'createdBy',
    'firstName lastName'
  );

  if (!question) {
    throw new ApiError(404, 'Question not found');
  }

  res.status(200).json(
    new ApiResponse(200, question, 'Question fetched successfully')
  );
});

export const updateQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, options, expectedKeywords, evaluationGuidelines } =
    req.body;

  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found');
  }

  if (question.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this question');
  }

  if (title) question.title = title;
  if (description) question.description = description;
  if (options) question.options = options;
  if (expectedKeywords) question.expectedKeywords = expectedKeywords;
  if (evaluationGuidelines) question.evaluationGuidelines = evaluationGuidelines;

  await question.save();

  res.status(200).json(
    new ApiResponse(200, question, 'Question updated successfully')
  );
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const question = await Question.findById(id);

  if (!question) {
    throw new ApiError(404, 'Question not found');
  }

  if (question.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this question');
  }

  await Question.findByIdAndDelete(id);

  res.status(200).json(
    new ApiResponse(200, {}, 'Question deleted successfully')
  );
});

export const approveQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { approvalStatus } = req.body;

  if (!['approved', 'rejected'].includes(approvalStatus)) {
    throw new ApiError(400, 'Invalid approval status');
  }

  const question = await Question.findByIdAndUpdate(
    id,
    { approvalStatus },
    { new: true }
  );

  if (!question) {
    throw new ApiError(404, 'Question not found');
  }

  res.status(200).json(
    new ApiResponse(200, question, `Question ${approvalStatus} successfully`)
  );
});
