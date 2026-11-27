const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      enum: { values: ['electrical', 'plumbing', 'furniture', 'cleaning', 'internet', 'other'], message: 'Invalid category' },
      required: [true, 'Category is required'],
    },
    priority: {
      type: String,
      enum: { values: ['low', 'medium', 'high'], message: 'Invalid priority' },
      default: 'medium',
    },
    status: {
      type: String,
      enum: { values: ['open', 'in_progress', 'resolved'], message: 'Invalid status' },
      default: 'open',
    },
    remarks: { type: String, trim: true, maxlength: 300 },
    resolvedAt: Date,
  },
  { timestamps: true }
);

complaintSchema.index({ status: 1, priority: 1 });
complaintSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
