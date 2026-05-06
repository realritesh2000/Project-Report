import User from '../models/User.js';
import { generateToken, generateRefreshToken } from '../utils/tokenUtils.js';
import { asyncHandler, ApiResponse, ApiError } from '../utils/apiResponse.js';

export const signup = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, phone, role, college, gradYear } =
    req.body;

  // Validation
  if (!email || !password || !firstName || !lastName) {
    throw new ApiError(400, 'Please provide all required fields');
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, 'Email already registered');
  }

  // Create user
  const user = await User.create({
    email,
    password,
    firstName,
    lastName,
    phone,
    role: role || 'student',
    college,
    gradYear,
  });

  // Generate tokens
  const accessToken = generateToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  res.status(201).json(
    new ApiResponse(201, { user: user.toJSON(), accessToken, refreshToken }, 'User registered successfully')
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    throw new ApiError(400, 'Please provide email and password');
  }

  // Find user
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Generate tokens
  const accessToken = generateToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  res.status(200).json(
    new ApiResponse(
      200,
      { user: user.toJSON(), accessToken, refreshToken },
      'User logged in successfully'
    )
  );
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token is required');
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const newAccessToken = generateToken(user._id);

    res.status(200).json(
      new ApiResponse(
        200,
        { accessToken: newAccessToken },
        'Access token refreshed successfully'
      )
    );
  } catch (error) {
    throw new ApiError(401, 'Invalid refresh token');
  }
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('badges.badgeId');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json(
    new ApiResponse(200, user, 'Profile fetched successfully')
  );
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, targetRole, college, gradYear, linkedin } =
    req.body;

  const updateData = {};
  if (firstName) updateData.firstName = firstName;
  if (lastName) updateData.lastName = lastName;
  if (phone) updateData.phone = phone;
  if (targetRole) updateData.targetRole = targetRole;
  if (college) updateData.college = college;
  if (gradYear) updateData.gradYear = gradYear;
  if (linkedin) updateData.linkedin = linkedin;

  const user = await User.findByIdAndUpdate(req.user._id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json(
    new ApiResponse(200, user, 'Profile updated successfully')
  );
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match');
  }

  const user = await User.findById(req.user._id).select('+password');
  const isPasswordValid = await user.comparePassword(currentPassword);

  if (!isPasswordValid) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json(
    new ApiResponse(200, {}, 'Password changed successfully')
  );
});

export const logout = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, {}, 'Logged out successfully')
  );
});
