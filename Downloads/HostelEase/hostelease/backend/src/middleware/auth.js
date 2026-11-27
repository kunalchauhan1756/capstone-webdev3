const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Verifies the access token and attaches req.user
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized, token missing');
  }
  const token = header.split(' ')[1];
  const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET); // errors handled by errorHandler
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'User no longer exists');
  req.user = user;
  next();
});

// Role based access control
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, `Role '${req.user ? req.user.role : 'guest'}' is not allowed to access this route`));
  }
  next();
};

module.exports = { protect, authorize };
