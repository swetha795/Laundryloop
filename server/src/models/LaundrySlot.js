import mongoose from 'mongoose';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const laundrySlotSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: [true, 'Slot date is required (YYYY-MM-DD)'],
      trim: true,
      match: [DATE_REGEX, 'Date must be in YYYY-MM-DD format'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required (HH:mm)'],
      trim: true,
      match: [TIME_REGEX, 'Start time must be in 24-hour HH:mm format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required (HH:mm)'],
      trim: true,
      match: [TIME_REGEX, 'End time must be in 24-hour HH:mm format'],
    },
    capacity: {
      type: Number,
      required: [true, 'Slot capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [200, 'Capacity cannot exceed 200'],
      validate: {
        validator: Number.isInteger,
        message: 'Capacity must be a whole number',
      },
    },
    bookedCount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Booked count cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Booked count must be a whole number',
      },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent duplicate slots for the exact same date and time window
laundrySlotSchema.index({ date: 1, startTime: 1, endTime: 1 }, { unique: true });
laundrySlotSchema.index({ date: 1, isAvailable: 1 });

laundrySlotSchema.virtual('availableCapacity').get(function getAvailableCapacity() {
  return Math.max(0, this.capacity - this.bookedCount);
});

laundrySlotSchema.pre('validate', function validateTimeRange() {
  if (this.startTime && this.endTime && TIME_REGEX.test(this.startTime) && TIME_REGEX.test(this.endTime)) {
    if (this.endTime <= this.startTime) {
      this.invalidate('endTime', 'End time must be later than start time');
    }
  }
  if (typeof this.bookedCount === 'number' && typeof this.capacity === 'number') {
    if (this.bookedCount > this.capacity) {
      this.invalidate('bookedCount', 'Booked count cannot exceed slot capacity');
    }
  }
});

const LaundrySlot = mongoose.model('LaundrySlot', laundrySlotSchema);

export default LaundrySlot;
