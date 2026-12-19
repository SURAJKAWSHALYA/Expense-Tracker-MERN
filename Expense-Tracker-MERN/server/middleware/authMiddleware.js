const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch authenticated user without sensitive credentials/tokens
    const user = await User.findById(decoded.id).select(
      '-passwordHash -verificationCode -verificationExpires -resetPasswordTokenHash -resetPasswordExpires'
    );

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const requireAdmin = (req, res, next) => {
  const adminEmails = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const isEnvAdmin = req.user?.email && adminEmails.includes(String(req.user.email).toLowerCase());

  if (!req.user || (req.user.role !== 'admin' && !isEnvAdmin)) {
    return res.status(403).json({
      message: 'Forbidden: Administrator access is required for this resource.',
    });
  }
  return next();
};

module.exports = { protect, requireAdmin };
