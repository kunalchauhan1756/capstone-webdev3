const Room = require('../models/Room');
const Complaint = require('../models/Complaint');
const Allocation = require('../models/Allocation');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/stats  (warden/admin) - built with MongoDB aggregation pipelines
exports.getStats = asyncHandler(async (req, res) => {
  const [occupancyByHostel, complaintsByStatus, complaintsByCategory, pendingRequests, students] =
    await Promise.all([
      Room.aggregate([
        {
          $group: {
            _id: '$hostel',
            totalRooms: { $sum: 1 },
            totalCapacity: { $sum: '$capacity' },
            occupied: { $sum: '$occupied' },
            vacantRooms: { $sum: { $cond: [{ $lt: ['$occupied', '$capacity'] }, 1, 0] } },
          },
        },
        { $lookup: { from: 'hostels', localField: '_id', foreignField: '_id', as: 'hostel' } },
        { $unwind: '$hostel' },
        {
          $project: {
            _id: 0,
            hostelId: '$_id',
            hostel: '$hostel.name',
            totalRooms: 1,
            totalCapacity: 1,
            occupied: 1,
            vacantRooms: 1,
          },
        },
        { $sort: { hostel: 1 } },
      ]),
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Complaint.aggregate([
        {
          $group: {
            _id: '$category',
            total: { $sum: 1 },
            open: { $sum: { $cond: [{ $ne: ['$status', 'resolved'] }, 1, 0] } },
          },
        },
        { $sort: { total: -1 } },
      ]),
      Allocation.countDocuments({ status: 'requested' }),
      User.countDocuments({ role: 'student' }),
    ]);

  const countOf = (s) => (complaintsByStatus.find((c) => c._id === s) || { count: 0 }).count;

  res.json({
    success: true,
    data: {
      totals: {
        students,
        pendingRequests,
        openComplaints: countOf('open'),
        inProgressComplaints: countOf('in_progress'),
        resolvedComplaints: countOf('resolved'),
      },
      occupancyByHostel,
      complaintsByStatus: complaintsByStatus.map((c) => ({ status: c._id, count: c.count })),
      complaintsByCategory: complaintsByCategory.map((c) => ({ category: c._id, total: c.total, open: c.open })),
    },
  });
});
