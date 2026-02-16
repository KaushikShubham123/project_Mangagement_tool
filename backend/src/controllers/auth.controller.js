const User = require('../models/User');
const { generateTokenPair, verifyRefreshToken } = require('../services/auth.service');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ApiError(409, 'Email already in use'));
    }

    const user = await User.create({ name, email, password });
    const { accessToken, refreshToken } = generateTokenPair(user._id.toString());

    // Persist refresh token
    user.refreshToken = refreshToken;
    await user.save({ validateModifiedOnly: true });

    res.status(201).json(
      new ApiResponse(201, 'Registration successful', {
        user,
        accessToken,
        refreshToken,
      })
    );
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user || !(await user.comparePassword(password))) {
      return next(new ApiError(401, 'Invalid email or password'));
    }

    const { accessToken, refreshToken } = generateTokenPair(user._id.toString());

    user.refreshToken = refreshToken;
    await user.save({ validateModifiedOnly: true });

    res.json(
      new ApiResponse(200, 'Login successful', {
        user,
        accessToken,
        refreshToken,
      })
    );
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return next(new ApiError(400, 'Refresh token is required'));
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return next(new ApiError(401, 'Invalid or expired refresh token'));
    }

    const user = await User.findById(decoded.userId).select('+refreshToken');
    if (!user || user.refreshToken !== refreshToken) {
      return next(new ApiError(401, 'Refresh token has been revoked'));
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(user._id.toString());

    // Rotate refresh token
    user.refreshToken = newRefreshToken;
    await user.save({ validateModifiedOnly: true });

    res.json(
      new ApiResponse(200, 'Token refreshed', {
        accessToken,
        refreshToken: newRefreshToken,
      })
    );
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    res.json(new ApiResponse(200, 'Logged out successfully'));
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    res.json(new ApiResponse(200, 'Profile fetched', req.user));
  } catch (error) {
    next(error);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'avatar'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json(new ApiResponse(200, 'Profile updated', user));
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return next(new ApiError(401, 'Current password is incorrect'));
    }

    user.password = newPassword;
    await user.save();

    // Invalidate all existing refresh tokens by rotating
    const { accessToken, refreshToken } = generateTokenPair(user._id.toString());
    user.refreshToken = refreshToken;
    await user.save({ validateModifiedOnly: true });

    res.json(new ApiResponse(200, 'Password changed successfully', { accessToken, refreshToken }));
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, refresh, logout, getMe, updateMe, changePassword };
