const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to protect routes via JWT token
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    return next(new Error('Access denied. No authentication token provided.'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      return next(new Error('User belonging to this token no longer exists.'));
    }

    if (!user.isActive) {
      res.status(403);
      return next(new Error('Your account has been deactivated. Contact administration.'));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    error.message = 'Not authorized, token verification failed.';
    next(error);
  }
};

// Middleware for role-based access control (RBAC)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(`User role '${req.user ? req.user.role : 'anonymous'}' is not authorized to access this route.`)
      );
    }
    next();
  };
};

module.exports = { protect, authorize };
