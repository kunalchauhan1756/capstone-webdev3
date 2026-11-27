const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    hostel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel', required: [true, 'Hostel is required'] },
    block: { type: String, required: [true, 'Block is required'], trim: true },
    roomNumber: { type: String, required: [true, 'Room number is required'], trim: true },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [6, 'Capacity cannot exceed 6'],
    },
    occupied: {
      type: Number,
      default: 0,
      min: [0, 'Occupied cannot be negative'],
      validate: {
        validator: function (v) {
          return v <= this.capacity;
        },
        message: 'Occupied cannot exceed capacity',
      },
    },
  },
  { timestamps: true }
);

// Index 1: a room number is unique inside a hostel block
roomSchema.index({ hostel: 1, block: 1, roomNumber: 1 }, { unique: true });

module.exports = mongoose.model('Room', roomSchema);
