const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/users/warden  (admin only)
exports.createWarden = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const user = await User.create({ name, email, password, phone: phone || undefined, role: 'warden' });
  res.status(201).json({
    success: true,
    data: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// GET /api/users?role=student  (admin only)
exports.listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) {
    if (!['student', 'warden', 'admin'].includes(req.query.role)) throw new ApiError(400, 'Invalid role filter');
    filter.role = req.query.role;
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});
