import EventBooking from '../../models/core/EventBooking.js';
import Event from '../../models/core/Event.js';

export const createBooking = async (req, res, next) => {
  try {
    const { eventId, numberOfPasses, totalAmount } = req.body;
    const userId = req.user.id; // assuming auth middleware sets req.user

    // 1. Check if event exists and booking is available
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (!event.isBookingAvailable) {
      return res.status(400).json({ message: 'Booking is not available for this event' });
    }

    // 2. Check seat availability
    const availableSeats = event.totalSeats - (event.bookedSeats || 0);
    if (numberOfPasses > availableSeats) {
      return res.status(400).json({ message: `Only ${availableSeats} passes available` });
    }

    // 3. Create Booking
    const newBooking = new EventBooking({
      user: userId,
      event: eventId,
      numberOfPasses,
      totalAmount,
      paymentStatus: totalAmount === 0 ? 'Completed' : 'Pending', // Free event = completed
      bookingStatus: 'Confirmed'
    });

    await newBooking.save();

    // 4. Update Event booked seats
    event.bookedSeats = (event.bookedSeats || 0) + numberOfPasses;
    await event.save();

    res.status(201).json({
      message: 'Pass booked successfully',
      booking: newBooking
    });
  } catch (error) {
    next(error);
  }
};

export const getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const bookings = await EventBooking.find({ user: userId })
      .populate('event', 'title date time location image category')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await EventBooking.find()
      .populate('event', 'title date time location image category')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};
