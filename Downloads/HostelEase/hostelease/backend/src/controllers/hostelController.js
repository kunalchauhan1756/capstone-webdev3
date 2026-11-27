const Hostel = require('../models/Hostel');
const Room = require('../models/Room');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const normaliseBlocks = (blocks) => {
  const arr = Array.isArray(blocks) ? blocks : String(blocks || '').split(',');
  return [...new Set(arr.map((b) => String(b).trim()).filter(Boolean))];
};

// POST /api/hostels
exports.createHostel = asyncHandler(async (req, res) => {
  const hostel = await Hostel.create({ name: req.body.name, blocks: normaliseBlocks(req.body.blocks) });
  res.status(201).json({ success: true, data: hostel });
});

// GET /api/hostels
exports.getHostels = asyncHandler(async (req, res) => {
  const hostels = await Hostel.find().sort({ name: 1 });
  res.json({ success: true, count: hostels.length, data: hostels });
});

// PATCH /api/hostels/:id
exports.updateHostel = asyncHandler(async (req, res) => {
  const hostel = await Hostel.findById(req.params.id);
  if (!hostel) throw new ApiError(404, 'Hostel not found');

  if (req.body.name !== undefined) hostel.name = req.body.name;
  if (req.body.blocks !== undefined) {
    const blocks = normaliseBlocks(req.body.blocks);
    const orphan = await Room.exists({ hostel: hostel._id, block: { $nin: blocks } });
    if (orphan) throw new ApiError(400, 'Cannot remove a block that still has rooms');
    hostel.blocks = blocks;
  }
  await hostel.save();
  res.json({ success: true, data: hostel });
});

// DELETE /api/hostels/:id
exports.deleteHostel = asyncHandler(async (req, res) => {
  const hostel = await Hostel.findById(req.params.id);
  if (!hostel) throw new ApiError(404, 'Hostel not found');
  if (await Room.exists({ hostel: hostel._id })) {
    throw new ApiError(400, 'Delete the rooms of this hostel first');
  }
  await hostel.deleteOne();
  res.json({ success: true, message: 'Hostel deleted' });
});
