import AshramBooking from '../../models/ecommerce/AshramBooking.js';
import User from '../../models/users/User.js';
import Ashram from '../../models/directories/Ashram.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_T5QCR3Ba0l8d1E',
  key_secret: process.env.RAZORPAY_SECRET || 'GxIHwXd0smw8Eho5cDiOnbDr',
});

// @desc    Create a new ashram booking request
// @route   POST /api/ashram-bookings/request
// @access  Private
export const createRequest = async (req, res, next) => {
  try {
    const { ashramId, requestType, sevaInterests, checkInDate, checkOutDate, guests, roomsRequired, roomType, specialRequests } = req.body;
    
    const ashram = await Ashram.findById(ashramId);
    if (!ashram) {
      return res.status(404).json({ success: false, message: 'Ashram not found' });
    }

    const booking = await AshramBooking.create({
      user: req.user._id,
      ashram: ashramId,
      mandir: ashram.mandir,
      dham: ashram.dham,
      requestType,
      sevaInterests,
      checkInDate,
      checkOutDate,
      guests,
      roomsRequired,
      roomType,
      specialRequests
    });

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's ashram bookings
// @route   GET /api/ashram-bookings/my-bookings
// @access  Private
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await AshramBooking.find({ user: req.user._id })
      .populate('ashram', 'name location profilePic')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get staff bookings
// @route   GET /api/ashram-bookings/staff-view
// @access  Private/Admin/Staff
export const getStaffBookings = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === 'staff') {
      const userDoc = await User.findById(req.user._id);
      const staffUser = await import('../../models/users/Staff.js').then(m => m.default).then(Staff => Staff.findOne({
        $or: [
          { 'contact.email': userDoc.email }, 
          { 'contact.phone': userDoc.phone }
        ]
      }).populate('employment.assignedMandir employment.assignedDham'));
      
      if (staffUser?.employment?.assignedMandir) {
        filter.mandir = staffUser.employment.assignedMandir._id;
      } else if (staffUser?.employment?.assignedDham) {
        filter.dham = staffUser.employment.assignedDham._id;
      } else {
        if (req.query.mandir) filter.mandir = req.query.mandir;
        if (req.query.dham) filter.dham = req.query.dham;
      }
    } else if (req.user.role === 'admin') {
      if (req.query.mandir) filter.mandir = req.query.mandir;
      if (req.query.dham) filter.dham = req.query.dham;
    }

    const bookings = await AshramBooking.find(filter)
      .populate('user', 'name email phone')
      .populate('ashram', 'name')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send Quote / Confirm Details
// @route   PUT /api/ashram-bookings/:id/send-quote
// @access  Private/Admin/Staff
export const sendQuote = async (req, res, next) => {
  try {
    const { quotedMinimumDonation, advanceRequired, staffMessage } = req.body;
    let booking = await AshramBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.quotedMinimumDonation = quotedMinimumDonation || 0;
    booking.advanceRequired = advanceRequired || 0;
    booking.staffMessage = staffMessage || 'Your request is confirmed. Please proceed with donation/advance.';
    
    // If no advance required, can directly move to Confirmed
    if (booking.advanceRequired === 0) {
      booking.status = 'Confirmed';
      booking.paymentStatus = 'Free';
    } else {
      booking.status = 'Quote Sent';
    }
    
    booking.handledBy = req.user._id;

    await booking.save();
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Propose Alternate Options
// @route   PUT /api/ashram-bookings/:id/propose-alternate
// @access  Private/Admin/Staff
export const proposeAlternate = async (req, res, next) => {
  try {
    const { proposedCheckInDate, proposedCheckOutDate, proposedRooms, proposedRoomType, staffMessage, quotedMinimumDonation, advanceRequired } = req.body;
    let booking = await AshramBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.proposedCheckInDate = proposedCheckInDate;
    booking.proposedCheckOutDate = proposedCheckOutDate;
    booking.proposedRooms = proposedRooms;
    booking.proposedRoomType = proposedRoomType;
    booking.staffMessage = staffMessage;
    booking.quotedMinimumDonation = quotedMinimumDonation || 0;
    booking.advanceRequired = advanceRequired || 0;
    booking.status = 'Alternate Proposed';
    booking.handledBy = req.user._id;

    await booking.save();
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept Alternate Options
// @route   PUT /api/ashram-bookings/:id/accept-alternate
// @access  Private
export const acceptAlternate = async (req, res, next) => {
  try {
    let booking = await AshramBooking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.status !== 'Alternate Proposed') {
      return res.status(400).json({ success: false, message: 'Invalid state' });
    }

    booking.checkInDate = booking.proposedCheckInDate;
    booking.checkOutDate = booking.proposedCheckOutDate;
    if(booking.proposedRooms) booking.roomsRequired = booking.proposedRooms;
    if(booking.proposedRoomType) booking.roomType = booking.proposedRoomType;
    
    if (booking.advanceRequired === 0) {
      booking.status = 'Confirmed';
      booking.paymentStatus = 'Free';
    } else {
      booking.status = 'Quote Sent';
    }
    
    await booking.save();
    
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Pay Advance/Donation (Initialize Razorpay)
// @route   POST /api/ashram-bookings/:id/pay-advance
// @access  Private
export const initializeAdvancePayment = async (req, res, next) => {
  try {
    const booking = await AshramBooking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status !== 'Quote Sent') {
      return res.status(400).json({ success: false, message: 'Booking is not ready for payment' });
    }

    const options = {
      amount: Math.round(booking.advanceRequired * 100),
      currency: "INR",
      receipt: `receipt_ashram_${booking._id}`
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({ success: true, data: { order, booking } });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Payment
// @route   POST /api/ashram-bookings/:id/verify-payment
// @access  Private
export const verifyAdvancePayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const booking = await AshramBooking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const secret = process.env.RAZORPAY_SECRET || 'GxIHwXd0smw8Eho5cDiOnbDr';
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      booking.status = 'Confirmed';
      booking.paymentStatus = 'AdvancePaid';
      booking.advancePaid = booking.advanceRequired;
      booking.razorpayOrderId = razorpay_order_id;
      booking.razorpayPaymentId = razorpay_payment_id;
      await booking.save();

      res.status(200).json({ success: true, data: booking });
    } else {
      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update Booking Status (Admin)
// @route   PUT /api/ashram-bookings/:id/status
// @access  Private/Admin/Staff
export const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    let booking = await AshramBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = status;
    booking.handledBy = req.user._id;
    await booking.save();

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};
