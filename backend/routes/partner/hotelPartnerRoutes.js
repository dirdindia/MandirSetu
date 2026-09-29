import express from 'express';
import verifyToken from '../../middleware/verifyToken.js';
import { checkRole } from '../../middleware/checkRole.js';
import { 
  getMyHotelProfile, 
  updateMyHotelProfile, 
  getMyRooms, 
  addRoom, 
  updateRoom, 
  deleteRoom,
  getPartnerBookings,
  getHotelDashboardStats
} from '../../controllers/partner/hotelPartnerController.js';

import {
  sendQuote,
  proposeAlternate,
  updateStatus
} from '../../controllers/directories/hotelBookingController.js';

const router = express.Router();

// Middleware to ensure user is a hotel_partner
router.use(verifyToken);
router.use(checkRole(['hotel_partner']));

// Hotel profile routes
router.get('/my-hotel', getMyHotelProfile);
router.put('/my-hotel', updateMyHotelProfile);

// Room management routes
router.get('/rooms', getMyRooms);
router.post('/rooms', addRoom);
router.put('/rooms/:id', updateRoom);
router.delete('/rooms/:id', deleteRoom);

// Bookings
router.get('/bookings', getPartnerBookings);
router.put('/bookings/:id/send-quote', sendQuote);
router.put('/bookings/:id/propose-alternate', proposeAlternate);
router.put('/bookings/:id/status', updateStatus);

// Dashboard Stats
router.get('/dashboard-stats', getHotelDashboardStats);

export default router;
