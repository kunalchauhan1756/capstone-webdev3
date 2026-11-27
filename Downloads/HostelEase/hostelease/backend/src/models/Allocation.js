const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    status: {
      type: String,
      enum: ['requested', 'allotted', 'rejected', 'cancelled', 'vacated'],
      default: 'requested',
    },
    // true while the student holds a pending request or a room
    active: { type: Boolean, default: true },
    remarks: { type: String, trim: true, maxlength: 200 },
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    allottedAt: Date,
    vacatedAt: Date,
  },
  { timestamps: true }
);

allocationSchema.pre('save', function () {
  this.active = ['requested', 'allotted'].includes(this.status);
});

// Index 2: a student can have only ONE active request/allotment at a time
allocationSchema.index({ student: 1 }, { unique: true, partialFilterExpression: { active: true } });
allocationSchema.index({ room: 1, status: 1 });

module.exports = mongoose.model('Allocation', allocationSchema);
