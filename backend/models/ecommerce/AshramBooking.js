import mongoose from 'mongoose';

const ashramBookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ashram: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ashram',
    required: true
  },
  mandir: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Mandir'
  },
  dham: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dham'
  },
  // Type of Request
  requestType: {
    type: String,
    enum: ['Accommodation Only', 'Seva Only', 'Accommodation + Seva'],
    default: 'Accommodation Only'
  },
  sevaInterests: [{
    type: String,
    enum: ['Langar Seva', 'Cleaning', 'Management', 'Gardening', 'Gau Seva', 'Other']
  }],
  // Original Request Details
  checkInDate: { type: Date, required: true },
  checkOutDate: { type: Date, required: true },
  guests: {
    adults: { type: Number, required: true, min: 1 },
    children: { type: Number, default: 0 }
  },
  roomsRequired: { type: Number, default: 0 },
  roomType: { type: String, trim: true },
  specialRequests: { type: String, trim: true },

  // Counter Proposal (Alternate Details by Staff)
  proposedCheckInDate: { type: Date },
  proposedCheckOutDate: { type: Date },
  proposedRooms: { type: Number },
  proposedRoomType: { type: String, trim: true },
  staffMessage: { type: String, trim: true },

  // Donation / Pricing & Payment
  quotedMinimumDonation: { type: Number, default: 0 }, // Staff suggests a minimum donation
  advanceRequired: { type: Number, default: 0 },
  advancePaid: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'AdvancePaid', 'FullyPaid', 'Refunded', 'Free'],
    default: 'Pending'
  },
  
  // Razorpay Details
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },

  // Booking Status
  status: {
    type: String,
    enum: [
      'Pending Request',    // User submitted request
      'Alternate Proposed', // Staff proposed new dates/donation
      'Quote Sent',         // Ready for donation/payment
      'Confirmed',          // Approved/Advance paid
      'Completed',          // Stay/Seva completed
      'Cancelled'           // Cancelled by user or staff
    ],
    default: 'Pending Request'
  },

  // Track who handled it
  handledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff'
  }
}, { timestamps: true });

const AshramBooking = mongoose.model('AshramBooking', ashramBookingSchema);
export default AshramBooking;
