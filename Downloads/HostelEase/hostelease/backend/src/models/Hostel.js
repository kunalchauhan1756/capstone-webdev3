const mongoose = require('mongoose');

const hostelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hostel name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Hostel name cannot exceed 60 characters'],
    },
    blocks: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one block is required',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hostel', hostelSchema);
