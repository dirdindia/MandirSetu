import HotelBooking from '../../models/directories/HotelBooking.js';
import User from '../../models/users/User.js';
import Hotel from '../../models/directories/Hotel.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_T5QCR3Ba0l8d1E',
  key_secret: process.env.RAZORPAY_SECRET || 'GxIHwXd0smw8Eho5cDiOnbDr',
});

// @desc    Create a new hotel booking request
// @route   POST /api/hotel-bookings/request
// @access  Private
// @desc    Get live availability for a hotel
// @route   GET /api/hotel-bookings/availability/:hotelId
// @access  Public
export const getAvailability = async (req, res, next) => {
  try {
    const { hotelId } = req.params;
    const { checkInDate, checkOutDate } = req.query;

    if (!checkInDate || !checkOutDate) {
      return res.status(400).json({ success: false, message: 'Check-in and Check-out dates are required' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    // Get all rooms for the hotel
    const Room = (await import('../../models/directories/Room.js')).default;
    const rooms = await Room.find({ hotel: hotelId, isAvailable: true });

    // Get overlapping bookings
    // A booking overlaps if: booking.checkInDate < checkOut AND booking.checkOutDate > checkIn
    const overlappingBookings = await HotelBooking.find({
      hotel: hotelId,
      status: { $in: ['Confirmed', 'Quote Sent'] },
      $or: [
        {
          checkInDate: { $lt: checkOut },
          checkOutDate: { $gt: checkIn }
        },
        {
          proposedCheckInDate: { $lt: checkOut },
          proposedCheckOutDate: { $gt: checkIn }
        }
      ]
    });

    // Calculate booked rooms per roomType
    const bookedRoomsCount = {};
    overlappingBookings.forEach(booking => {
      // Use proposed RoomType if exists, otherwise original
      const type = booking.proposedRoomType || booking.roomType;
      const count = booking.proposedRooms || booking.roomsRequired;
      
      if (type) {
        if (!bookedRoomsCount[type]) bookedRoomsCount[type] = 0;
        bookedRoomsCount[type] += count;
      }
    });

    // Calculate availability
    const availableRooms = rooms.map(room => {
      const booked = bookedRoomsCount[room.roomType] || 0;
      const available = Math.max(0, room.totalRooms - booked);
      
      return {
        ...room.toObject(),
        availableRooms: available
      };
    });

    res.status(200).json({
      success: true,
      data: availableRooms
    });
  } catch (error) {
    next(error);
  }
};

export const createRequest = async (req, res, next) => {
  try {
    const { hotelId, checkInDate, checkOutDate, guests, roomsRequired, roomType, specialRequests } = req.body;
    
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    const booking = await HotelBooking.create({
      user: req.user._id,
      hotel: hotelId,
      mandir: hotel.mandir,
      dham: hotel.dham,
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

// @desc    Get user's hotel bookings
// @route   GET /api/hotel-bookings/my-bookings
// @access  Private
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await HotelBooking.find({ user: req.user._id })
      .populate('hotel', 'name location profilePic')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get staff bookings (filtered by global/mandir/dham)
// @route   GET /api/hotel-bookings/staff-view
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
        // Global staff or Admin filtering by dropdown
        if (req.query.mandir) filter.mandir = req.query.mandir;
        if (req.query.dham) filter.dham = req.query.dham;
      }
    } else if (req.user.role === 'admin') {
      if (req.query.mandir) filter.mandir = req.query.mandir;
      if (req.query.dham) filter.dham = req.query.dham;
    }

    const bookings = await HotelBooking.find(filter)
      .populate('user', 'name email phone')
      .populate('hotel', 'name')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send Quote (Confirm booking)
// @route   PUT /api/hotel-bookings/:id/send-quote
// @access  Private/Admin/Staff
export const sendQuote = async (req, res, next) => {
  try {
    const { quotedTotalAmount, advanceRequired, staffMessage } = req.body;
    let booking = await HotelBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.quotedTotalAmount = quotedTotalAmount;
    booking.advanceRequired = advanceRequired;
    booking.staffMessage = staffMessage || 'Your booking request is confirmed. Please pay the advance.';
    booking.status = 'Quote Sent';
    booking.handledBy = req.user._id;

    await booking.save();
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Propose Alternate Options
// @route   PUT /api/hotel-bookings/:id/propose-alternate
// @access  Private/Admin/Staff
export const proposeAlternate = async (req, res, next) => {
  try {
    const { proposedCheckInDate, proposedCheckOutDate, proposedRooms, proposedRoomType, staffMessage, quotedTotalAmount, advanceRequired } = req.body;
    let booking = await HotelBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.proposedCheckInDate = proposedCheckInDate;
    booking.proposedCheckOutDate = proposedCheckOutDate;
    booking.proposedRooms = proposedRooms;
    booking.proposedRoomType = proposedRoomType;
    booking.staffMessage = staffMessage;
    booking.quotedTotalAmount = quotedTotalAmount;
    booking.advanceRequired = advanceRequired;
    booking.status = 'Alternate Proposed';
    booking.handledBy = req.user._id;

    await booking.save();
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept Alternate Options
// @route   PUT /api/hotel-bookings/:id/accept-alternate
// @access  Private
export const acceptAlternate = async (req, res, next) => {
  try {
    let booking = await HotelBooking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.status !== 'Alternate Proposed') {
      return res.status(400).json({ success: false, message: 'Invalid state' });
    }

    // Apply alternate details as original
    booking.checkInDate = booking.proposedCheckInDate;
    booking.checkOutDate = booking.proposedCheckOutDate;
    if(booking.proposedRooms) booking.roomsRequired = booking.proposedRooms;
    if(booking.proposedRoomType) booking.roomType = booking.proposedRoomType;
    
    booking.status = 'Quote Sent'; // Now it's ready for payment
    await booking.save();
    
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Pay Advance (Initialize Razorpay)
// @route   POST /api/hotel-bookings/:id/pay-advance
// @access  Private
export const initializeAdvancePayment = async (req, res, next) => {
  try {
    const booking = await HotelBooking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status !== 'Quote Sent') {
      return res.status(400).json({ success: false, message: 'Booking is not ready for payment' });
    }

    const options = {
      amount: Math.round(booking.advanceRequired * 100),
      currency: "INR",
      receipt: `receipt_hotel_${booking._id}`
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({ success: true, data: { order, booking } });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Payment
// @route   POST /api/hotel-bookings/:id/verify-payment
// @access  Private
export const verifyAdvancePayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const booking = await HotelBooking.findById(req.params.id);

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
// @route   PUT /api/hotel-bookings/:id/status
// @access  Private/Admin/Staff
export const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    let booking = await HotelBooking.findById(req.params.id);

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
