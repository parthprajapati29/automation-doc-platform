/**
 * Auth controller - register, login, and token validation.
 */
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * POST /api/auth/register
 * Body: { email, password, name? }
 */
exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    const user = await User.create({ email, password, name: name || '' });
    const token = generateToken(user._id);
    res.status(201).json({
      _id: user._id,
      email: user.email,
      name: user.name,
      token,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = generateToken(user._id);
    res.json({
      _id: user._id,
      email: user.email,
      name: user.name,
      token,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me - return current user (requires token).
 */
exports.me = async (req, res, next) => {
  try {
    res.json(req.user);
  } catch (err) {
    next(err);
  }
};
