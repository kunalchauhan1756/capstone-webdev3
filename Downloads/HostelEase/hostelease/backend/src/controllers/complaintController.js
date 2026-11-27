const Complaint = require('../models/Complaint');
const Allocation = require('../models/Allocation');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const populateComplaint = (query) =>
  query
    .populate('student', 'name email rollNo')
    .populate({ path: 'room', populate: { path: 'hostel', select: 'name' } });

// POST /api/complaints  (student)
exports.createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, priority } = req.body;
  const allotment = await Allocation.findOne({ student: req.user._id, status: 'allotted' });
  const complaint = await Complaint.create({
    student: req.user._id,
    room: allotment ? allotment.room : undefined,
    title,
    description,
    category,
    priority,
  });
  res.status(201).json({ success: true, data: complaint });
});

// GET /api/complaints/me  (student)
exports.myComplaints = asyncHandler(async (req, res) => {
  const complaints = await populateComplaint(Complaint.find({ student: req.user._id }).sort({ createdAt: -1 }));
  res.json({ success: true, count: complaints.length, data: complaints });
});

// GET /api/complaints?status=&category=&priority=  (warden/admin)
exports.listComplaints = asyncHandler(async (req, res) => {
  const filter = {};
  ['status', 'category', 'priority'].forEach((key) => {
    if (req.query[key]) filter[key] = req.query[key];
  });
  const complaints = await populateComplaint(Complaint.find(filter).sort({ createdAt: -1 }));
  res.json({ success: true, count: complaints.length, data: complaints });
});

// PATCH /api/complaints/:id  (warden/admin) - update status / remarks
exports.updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new ApiError(404, 'Complaint not found');

  if (req.body.status !== undefined) {
    complaint.status = req.body.status;
    complaint.resolvedAt = req.body.status === 'resolved' ? new Date() : undefined;
  }
  if (req.body.remarks !== undefined) complaint.remarks = req.body.remarks;
  await complaint.save();
  res.json({ success: true, data: complaint });
});
