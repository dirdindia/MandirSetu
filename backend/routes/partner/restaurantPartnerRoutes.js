import express from 'express';
import verifyToken from '../../middleware/verifyToken.js';
import { checkRole } from '../../middleware/checkRole.js';
import { 
  getMyrestaurantProfile, 
  updateMyrestaurantProfile, 
  getMydishs, 
  adddish, 
  updatedish, 
  deletedish,
  getPartnerBookings,
  getrestaurantDashboardStats
} from '../../controllers/partner/restaurantPartnerController.js';

import {
  sendQuote,
  proposeAlternate,
  updateStatus
} from '../../controllers/directories/restaurantBookingController.js';

const router = express.Router();

// Middleware to ensure user is a restaurant_partner
router.use(verifyToken);
router.use(checkRole(['restaurant_partner']));

// restaurant profile routes
router.get('/my-restaurant', getMyrestaurantProfile);
router.put('/my-restaurant', updateMyrestaurantProfile);

// dish management routes
router.get('/dishs', getMydishs);
router.post('/dishs', adddish);
router.put('/dishs/:id', updatedish);
router.delete('/dishs/:id', deletedish);

// Bookings
router.get('/bookings', getPartnerBookings);
router.put('/bookings/:id/send-quote', sendQuote);
router.put('/bookings/:id/propose-alternate', proposeAlternate);
router.put('/bookings/:id/status', updateStatus);

// Dashboard Stats
router.get('/dashboard-stats', getrestaurantDashboardStats);

export default router;
