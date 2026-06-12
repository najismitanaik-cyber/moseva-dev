// src/controllers/auth.controller.js
const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');

exports.register = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.register(req.body);
  // Set refresh token as httpOnly cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  res.status(201).json({ success: true, data: { user, accessToken } });
});

exports.login = catchAsync(async (req, res) => {
  const identifier = req.body.email || req.body.phone || req.body.identifier || req.body.username;
  const { user, accessToken, refreshToken } = await authService.login(identifier, req.body.password);
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  res.json({ success: true, data: { user, accessToken } });
});


exports.googleLogin = catchAsync(async (req, res) => {
  const { idToken, role } = req.body;
  if (!idToken) {
    throw new ApiError(400, 'NO_ID_TOKEN', 'Google ID Token is required');
  }
  const { user, accessToken, refreshToken } = await authService.googleLogin(idToken, role);
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  res.json({ success: true, data: { user, accessToken } });
});

exports.firebaseLogin = catchAsync(async (req, res) => {
  const { idToken, role } = req.body;
  if (!idToken) {
    throw new ApiError(400, 'NO_ID_TOKEN', 'Firebase ID Token is required');
  }
  const { user, accessToken, refreshToken } = await authService.firebaseLogin(idToken, role);
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  res.json({ success: true, data: { user, accessToken } });
});

exports.refresh = catchAsync(async (req, res) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
  if (!refreshToken) {
    throw new ApiError(400, 'NO_REFRESH_TOKEN', 'Refresh token is required');
  }
  try {
    const { accessToken } = await authService.refresh(refreshToken);
    res.json({ success: true, data: { accessToken } });
  } catch (err) {
    // Clear the invalid refresh token cookie immediately
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    throw err;
  }
});

exports.logout = catchAsync(async (req, res) => {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
  await authService.logout(refreshToken);
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });
  res.json({ success: true, message: 'Logged out successfully' });
});
