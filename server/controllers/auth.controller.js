const User = require('../models/User');
const Profile = require('../models/Profile');
const jwt = require('jsonwebtoken');
const { success, error } = require('../utils/responseFormatter');

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return error(res, 'An account with this email already exists.', 409);

    const user = await User.create({ name, email, password });
    // Create a default empty profile
    await Profile.create({ user: user._id, city: req.body.city || 'Delhi' });

    const token = generateToken(user._id);
    return success(res, { token, user: user.toSafeObject() }, 'Account created successfully.', 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return error(res, 'Invalid email or password.', 401);
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);
    return success(res, { token, user: user.toSafeObject() }, 'Logged in successfully.');
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id });
  return success(res, { user: req.user, profile });
};

module.exports = { register, login, getMe };
