const Hostel = require('../models/Hostel');
const Room = require('../models/Room');
const Allocation = require('../models/Allocation');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/rooms
exports.createRoom = asyncHandler(async (req, res) => {
  const { hostel: hostelId, block, roomNumber, capacity } = req.body;
  const hostel = await Hostel.findById(hostelId);
  if (!hostel) throw new ApiError(404, 'Hostel not found');
  if (!hostel.blocks.includes(block)) {
    throw new ApiError(400, `Block '${block}' does not exist in ${hostel.name}`);
  }
  const room = await Room.create({ hostel: hostel._id, block, roomNumber, capacity: Number(capacity) });
  res.status(201).json({ success: true, data: room });
});

// GET /api/rooms?hostel=&block=&vacant=true
exports.getRooms = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.hostel) filter.hostel = req.query.hostel;
  if (req.query.block) filter.block = req.query.block;
  if (req.query.vacant === 'true') filter.$expr = { $lt: ['$occupied', '$capacity'] };

  const rooms = await Room.find(filter).populate('hostel', 'name').sort({ block: 1, roomNumber: 1 });
  res.json({ success: true, count: rooms.length, data: rooms });
});

// PATCH /api/rooms/:id   (capacity check: cannot go below current occupancy)
exports.updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Room not found');

  if (req.body.capacity !== undefined) {
    const capacity = Number(req.body.capacity);
    if (capacity < room.occupied) {
      throw new ApiError(400, `Capacity cannot be less than current occupancy (${room.occupied})`);
    }
    room.capacity = capacity;
  }
  await room.save();
  res.json({ success: true, data: room });
});

// DELETE /api/rooms/:id
exports.deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Room not found');
  if (room.occupied > 0 || (await Allocation.exists({ room: room._id, active: true }))) {
    throw new ApiError(400, 'Room has students or pending requests, cannot delete');
  }
  await room.deleteOne();
  res.json({ success: true, message: 'Room deleted' });
});
