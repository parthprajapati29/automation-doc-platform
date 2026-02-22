/**
 * JWT authentication middleware.
 * Protects all API routes except /api/auth.
 * Expects: Authorization: Bearer <token> or x-auth-token: <token>
 */
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET && process.env.NODE_ENV === 'production') {
  console.warn('JWT_SECRET is not set in production');
}

/**
 * Verify JWT and attach req.user. Responds 401 if invalid/missing.
 */
const protect = async (req, res, next) => {
  let token = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  } else if (req.headers['x-auth-token']) {
    token = req.headers['x-auth-token'];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized - no token' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET || 'dev-secret-change-in-production');
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    next(err);
  }
};

module.exports = { protect };
