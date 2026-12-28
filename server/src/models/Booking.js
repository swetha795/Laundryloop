import mongoose from 'mongoose';

export const BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Washing',
  'Drying',
  'Ready for Collection',
  'Completed',
  'Cancelled',
];

export const ACTIVE_BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Washing',
  'Drying',
  'Ready for Collection',
];

export const QUEUE_ELIGIBLE_STATUSES = [
  'Confirmed',
  'In Progress',
  'Washing',
  'Drying',
];

export const CANCELLABLE_STATUSES = ['Pending', 'Confirmed'];

export const LAUNDRY_TYPES = [
  'Regular',
  'Delicates',
  'Heavy Duty',
  'Bed Linen',
  'Express',
];

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student ID is required'],
      index: true,
    },
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LaundrySlot',
      required: [true, 'Slot ID is required'],
      index: true,
    },
    bookingDate: {
      type: String,
      required: [true, 'Booking date is required'],
      trim: true,
    },
    laundryType: {
      type: String,
      required: [true, 'Laundry type is required'],
      enum: {
        values: LAUNDRY_TYPES,
        message: `Laundry type must be one of: ${LAUNDRY_TYPES.join(', ')}`,
      },
      default: 'Regular',
    },
    numberOfBags: {
      type: Number,
      required: [true, 'Number of bags is required'],
      min: [1, 'At least 1 bag is required'],
      max: [10, 'Maximum 10 bags allowed per booking'],
      validate: {
        validator: Number.isInteger,
        message: 'Number of bags must be a whole number',
      },
    },
    specialInstructions: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Special instructions cannot exceed 300 characters'],
    },
    status: {
      type: String,
      enum: {
        values: BOOKING_STATUSES,
        message: `Status must be one of: ${BOOKING_STATUSES.join(', ')}`,
      },
      default: 'Confirmed',
      index: true,
    },
    queuePosition: {
      type: Number,
      default: null,
      min: [1, 'Queue position must be at least 1'],
    },
    estimatedDuration: {
      type: Number,
      default: 0,
      min: [0, 'Estimated duration cannot be negative'],
    },
    qrCode: {
      type: String,
      default: null,
    },
    qrTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    qrIssuedAt: {
      type: Date,
      default: null,
      select: false,
    },
    qrExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    qrUsedAt: {
      type: Date,
      default: null,
      select: false,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.qrTokenHash;
        delete ret.qrIssuedAt;
        delete ret.qrExpiresAt;
        delete ret.qrUsedAt;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.qrTokenHash;
        delete ret.qrIssuedAt;
        delete ret.qrExpiresAt;
        delete ret.qrUsedAt;
        delete ret.__v;
        return ret;
      },
    },
  }
);

bookingSchema.index({ studentId: 1, createdAt: -1 });
bookingSchema.index({ slotId: 1, status: 1 });
bookingSchema.index({ status: 1, bookingDate: 1 });
bookingSchema.index({ status: 1, queuePosition: 1 });
bookingSchema.index(
  { qrTokenHash: 1 },
  { unique: true, partialFilterExpression: { qrTokenHash: { $type: 'string' } } }
);

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
