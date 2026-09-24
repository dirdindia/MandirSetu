import express from 'express';
import {
  createRequest,
  getMyBookings,
  getStaffBookings,
  sendQuote,
  proposeAlternate,
  acceptAlternate,
  initializeAdvancePayment,
  verifyAdvancePayment,
  updateStatus
} from '../../controllers/ecommerce/ashramBookingController.js';
import verifyToken from '../../middleware/verifyToken.js';
import verifyAdminOrStaff from '../../middleware/verifyAdminOrStaff.js';

const router = express.Router();

// User routes
router.post('/request', verifyToken, createRequest);
router.get('/my-bookings', verifyToken, getMyBookings);
router.put('/:id/accept-alternate', verifyToken, acceptAlternate);
router.post('/:id/pay-advance', verifyToken, initializeAdvancePayment);
router.post('/:id/verify-payment', verifyToken, verifyAdvancePayment);

// Admin/Staff routes
router.get('/staff-view', verifyToken, verifyAdminOrStaff, getStaffBookings);
router.put('/:id/send-quote', verifyToken, verifyAdminOrStaff, sendQuote);
router.put('/:id/propose-alternate', verifyToken, verifyAdminOrStaff, proposeAlternate);
router.put('/:id/status', verifyToken, verifyAdminOrStaff, updateStatus);

export default router;
