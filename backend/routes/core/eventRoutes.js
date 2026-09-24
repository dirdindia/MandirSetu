import express from 'express';
import { createEvent, getEvents, getEventById, deleteEvent } from '../../controllers/core/eventController.js';
import { createBooking, getUserBookings, getAllBookings } from '../../controllers/core/eventBookingController.js';
import verifyToken from '../../middleware/verifyToken.js';

const router = express.Router();

router.route('/')
  .post(createEvent)
  .get(getEvents);

// Booking Routes
router.post('/book', verifyToken, createBooking);
router.get('/my-bookings', verifyToken, getUserBookings);
router.get('/all-bookings', getAllBookings);

router.route('/:id')
  .get(getEventById)
  .delete(deleteEvent);

export default router;
