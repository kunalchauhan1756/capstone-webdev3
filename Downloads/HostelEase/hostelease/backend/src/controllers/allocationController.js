const Room = require('../models/Room');
const Allocation = require('../models/Allocation');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const populateAllocation = (query) =>
  query
    .populate('student', 'name email rollNo')
    .populate({ path: 'room', populate: { path: 'hostel', select: 'name' } });

// POST /api/allocations  (student) - room request
exports.requestRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.body.roomId);
  if (!room) throw new ApiError(404, 'Room not found');
  if (room.occupied >= room.capacity) throw new ApiError(400, 'Room is already full');

  if (await Allocation.exists({ student: req.user._id, active: true })) {
    throw new ApiError(400, 'You already have an active request or an allotted room');
  }
  const allocation = await Allocation.create({ student: req.user._id, room: room._id });
  res.status(201).json({ success: true, data: allocation });
});

// GET /api/allocations/me  (student)
exports.myAllocations = asyncHandler(async (req, res) => {
  const current = await populateAllocation(Allocation.findOne({ student: req.user._id, active: true }));
  const history = await populateAllocation(
    Allocation.find({ student: req.user._id, active: false }).sort({ updatedAt: -1 })
  );
  res.json({ success: true, data: { current, history } });
});

// GET /api/allocations?status=requested  (warden/admin)
exports.listAllocations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const allocations = await populateAllocation(Allocation.find(filter).sort({ createdAt: -1 }));
  res.json({ success: true, count: allocations.length, data: allocations });
});

// PATCH /api/allocations/:id/allot  (warden/admin)
exports.allot = asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);
  if (!allocation) throw new ApiError(404, 'Allocation not found');
  if (allocation.status !== 'requested') throw new ApiError(400, `Cannot allot a '${allocation.status}' request`);

  // Atomic capacity check: increments only if there is still space
  const room = await Room.findOneAndUpdate(
    { _id: allocation.room, $expr: { $lt: ['$occupied', '$capacity'] } },
    { $inc: { occupied: 1 } },
    { new: true }
  );
  if (!room) throw new ApiError(400, 'Room is full, cannot allot');

  try {
    allocation.status = 'allotted';
    allocation.allottedAt = new Date();
    allocation.decidedBy = req.user._id;
    await allocation.save();
  } catch (err) {
    await Room.updateOne({ _id: room._id }, { $inc: { occupied: -1 } }); // rollback
    throw err;
  }
  res.json({ success: true, data: allocation });
});

// PATCH /api/allocations/:id/reject  (warden/admin)
exports.reject = asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);
  if (!allocation) throw new ApiError(404, 'Allocation not found');
  if (allocation.status !== 'requested') throw new ApiError(400, `Cannot reject a '${allocation.status}' request`);

  allocation.status = 'rejected';
  allocation.remarks = req.body.remarks;
  allocation.decidedBy = req.user._id;
  await allocation.save();
  res.json({ success: true, data: allocation });
});

// PATCH /api/allocations/:id/cancel  (student - own pending request)
exports.cancel = asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);
  if (!allocation) throw new ApiError(404, 'Allocation not found');
  if (!allocation.student.equals(req.user._id)) throw new ApiError(403, 'Not your request');
  if (allocation.status !== 'requested') throw new ApiError(400, 'Only pending requests can be cancelled');

  allocation.status = 'cancelled';
  await allocation.save();
  res.json({ success: true, data: allocation });
});

// PATCH /api/allocations/:id/vacate  (owner student, warden or admin)
exports.vacate = asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);
  if (!allocation) throw new ApiError(404, 'Allocation not found');
  if (req.user.role === 'student' && !allocation.student.equals(req.user._id)) {
    throw new ApiError(403, 'You can only vacate your own room');
  }
  if (allocation.status !== 'allotted') throw new ApiError(400, 'Only an allotted room can be vacated');

  allocation.status = 'vacated';
  allocation.vacatedAt = new Date();
  await allocation.save();
  await Room.updateOne({ _id: allocation.room, occupied: { $gt: 0 } }, { $inc: { occupied: -1 } });
  res.json({ success: true, data: allocation });
});
