import restaurantBooking from '../../models/directories/RestaurantBooking.js';
import User from '../../models/users/User.js';
import Restaurant from '../../models/directories/Restaurant.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_T5QCR3Ba0l8d1E',
  key_secret: process.env.RAZORPAY_SECRET || 'GxIHwXd0smw8Eho5cDiOnbDr',
});

// @desc    Create a new restaurant booking request
// @route   POST /api/restaurant-bookings/request
// @access  Private
// @desc    Get live availability for a restaurant
// @route   GET /api/restaurant-bookings/availability/:restaurantId
// @access  Public
export const getAvailability = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const { checkInDate, checkOutDate } = req.query;

    if (!checkInDate || !checkOutDate) {
      return res.status(400).json({ success: false, message: 'Check-in and Check-out dates are required' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    // Get all dishs for the restaurant
    const dish = (await import('../../models/directories/Dish.js')).default;
    const dishs = await dish.find({ restaurant: restaurantId, isAvailable: true });

    // Get overlapping bookings
    // A booking overlaps if: booking.checkInDate < checkOut AND booking.checkOutDate > checkIn
    const overlappingBookings = await restaurantBooking.find({
      restaurant: restaurantId,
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

    // Calculate booked dishs per dishType
    const bookeddishsCount = {};
    overlappingBookings.forEach(booking => {
      // Use proposed dishType if exists, otherwise original
      const type = booking.proposeddishType || booking.dishType;
      const count = booking.proposeddishs || booking.dishsRequired;
      
      if (type) {
        if (!bookeddishsCount[type]) bookeddishsCount[type] = 0;
        bookeddishsCount[type] += count;
      }
    });

    // Calculate availability
    const availabledishs = dishs.map(dish => {
      const booked = bookeddishsCount[dish.dishType] || 0;
      const available = Math.max(0, dish.totaldishs - booked);
      
      return {
        ...dish.toObject(),
        availabledishs: available
      };
    });

    res.status(200).json({
      success: true,
      data: availabledishs
    });
  } catch (error) {
    next(error);
  }
};

export const createRequest = async (req, res, next) => {
  try {
    const { restaurantId, checkInDate, checkOutDate, guests, dishsRequired, dishType, specialRequests, selectedDishes } = req.body;
    
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'restaurant not found' });
    }

    const booking = await restaurantBooking.create({
      user: req.user._id,
      restaurant: restaurantId,
      mandir: restaurant.mandir,
      dham: restaurant.dham,
      checkInDate,
      checkOutDate,
      guests,
      dishsRequired,
      dishType,
      specialRequests,
      selectedDishes
    });

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's restaurant bookings
// @route   GET /api/restaurant-bookings/my-bookings
// @access  Private
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await restaurantBooking.find({ user: req.user._id })
      .populate('restaurant', 'name location profilePic')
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
// @route   GET /api/restaurant-bookings/staff-view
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

    const bookings = await restaurantBooking.find(filter)
      .populate('user', 'name email phone')
      .populate('restaurant', 'name')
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
// @route   PUT /api/restaurant-bookings/:id/send-quote
// @access  Private/Admin/Staff
export const sendQuote = async (req, res, next) => {
  try {
    const { quotedTotalAmount, advanceRequired, staffMessage } = req.body;
    let booking = await restaurantBooking.findById(req.params.id);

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
// @route   PUT /api/restaurant-bookings/:id/propose-alternate
// @access  Private/Admin/Staff
export const proposeAlternate = async (req, res, next) => {
  try {
    const { proposedCheckInDate, proposedCheckOutDate, proposeddishs, proposeddishType, staffMessage, quotedTotalAmount, advanceRequired } = req.body;
    let booking = await restaurantBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.proposedCheckInDate = proposedCheckInDate;
    booking.proposedCheckOutDate = proposedCheckOutDate;
    booking.proposeddishs = proposeddishs;
    booking.proposeddishType = proposeddishType;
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
// @route   PUT /api/restaurant-bookings/:id/accept-alternate
// @access  Private
export const acceptAlternate = async (req, res, next) => {
  try {
    let booking = await restaurantBooking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.status !== 'Alternate Proposed') {
      return res.status(400).json({ success: false, message: 'Invalid state' });
    }

    // Apply alternate details as original
    booking.checkInDate = booking.proposedCheckInDate;
    booking.checkOutDate = booking.proposedCheckOutDate;
    if(booking.proposeddishs) booking.dishsRequired = booking.proposeddishs;
    if(booking.proposeddishType) booking.dishType = booking.proposeddishType;
    
    booking.status = 'Quote Sent'; // Now it's ready for payment
    await booking.save();
    
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Pay Advance (Initialize Razorpay)
// @route   POST /api/restaurant-bookings/:id/pay-advance
// @access  Private
export const initializeAdvancePayment = async (req, res, next) => {
  try {
    const booking = await restaurantBooking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status !== 'Quote Sent') {
      return res.status(400).json({ success: false, message: 'Booking is not ready for payment' });
    }

    const options = {
      amount: Math.round(booking.advanceRequired * 100),
      currency: "INR",
      receipt: `receipt_restaurant_${booking._id}`
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({ success: true, data: { order, booking } });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Payment
// @route   POST /api/restaurant-bookings/:id/verify-payment
// @access  Private
export const verifyAdvancePayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const booking = await restaurantBooking.findById(req.params.id);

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
// @route   PUT /api/restaurant-bookings/:id/status
// @access  Private/Admin/Staff
export const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    let booking = await restaurantBooking.findById(req.params.id);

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
