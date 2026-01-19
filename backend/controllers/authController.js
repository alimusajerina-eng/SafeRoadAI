/**
 * @file authController.js
 * @description Authentication controller: register, login, logout, and user
 * profile management. Uses JWT for session tokens and delegates error
 * handling to centralized middleware.
 */

const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const jwt = require("jsonwebtoken");

/**
 * Register a new user. Validates required fields and creates a User
 * document. Worker accounts require a `workerId`.
 *
 * @route POST /api/auth/register
 */
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, phone, workerId } = req.body;

  // Validate worker ID if role is worker
  if (role === "worker" && !workerId) {
    return next(
      new ErrorResponse("Worker ID is required for worker accounts", 400)
    );
  }

  // Create user object
  const userData = {
    name,
    email,
    password,
    role: role || "user",
    phone,
  };

  // Add workerId only if provided (for worker role)
  if (workerId) {
    userData.workerId = workerId;
  }

  // Create user
  const user = await User.create(userData);

  sendTokenResponse(user, 200, res);
});

/**
 * Authenticate a user with email and password. Returns a signed JWT
 * in a cookie and in the JSON response body.
 *
 * @route POST /api/auth/login
 */
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate email & password
  if (!email || !password) {
    return next(new ErrorResponse("Please provide an email and password", 400));
  }

  // Check for user
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new ErrorResponse("Invalid credentials", 401));
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return next(new ErrorResponse("Invalid credentials", 401));
  }

  sendTokenResponse(user, 200, res);
});

/**
 * Get the authenticated user's profile.
 *
 * @route GET /api/auth/me
 */
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * Update basic user details (name, email, phone).
 *
 * @route PUT /api/auth/updatedetails
 */
exports.updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
  };

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * Update the authenticated user's password. Verifies current password
 * before applying a new password.
 *
 * @route PUT /api/auth/updatepassword
 */
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select("+password");

  // Check current password
  if (!(await user.matchPassword(req.body.currentPassword))) {
    return next(new ErrorResponse("Password is incorrect", 401));
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

/**
 * Log out the user by clearing the auth cookie.
 *
 * @route GET /api/auth/logout
 */
exports.logout = asyncHandler(async (req, res, next) => {
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Delete the authenticated user's account and cascade-delete related data.
 * This endpoint removes the user document and relies on model hooks to
 * clean up dependent resources (reports, etc.).
 *
 * @route DELETE /api/auth/me
 */
exports.deleteAccount = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) return next(new ErrorResponse("User not found", 404));

  await user.deleteOne();

  // Clear cookie
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({ success: true, data: {} });
});

/**
 * Create a JWT for the given user, set it as a secure cookie (when in
 * production) and return the token in the JSON response.
 *
 * @param {import('../models/User')} user
 * @param {number} statusCode
 * @param {import('express').Response} res
 */
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  const cookieExpire = parseInt(process.env.JWT_COOKIE_EXPIRE) || 30;
  const options = {
    expires: new Date(Date.now() + cookieExpire * 24 * 60 * 60 * 1000),
    httpOnly: true,
  };

  if (process.env.NODE_ENV === "production") {
    options.secure = true;
  }

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
  });
};
