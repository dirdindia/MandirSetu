import express from 'express';
import {
  createRequest,
  getAvailability,
  getMyBookings,
  getStaffBookings,
  sendQuote,
  proposeAlternate,
  acceptAlternate,
  initializeAdvancePayment,
  verifyAdvancePayment,
  updateStatus
} from '../../controllers/directories/restaurantBookingController.js';
import verifyToken from '../../middleware/verifyToken.js';
import { checkRole } from '../../middleware/checkRole.js';

const router = express.Router();

// Public Routes
router.get('/availability/:restaurantId', getAvailability);

// Devotee Routes (Requires Auth)
router.use(verifyToken);

router.post('/request', createRequest);
router.get('/my-bookings', getMyBookings);
router.put('/:id/accept-alternate', acceptAlternate);
router.post('/:id/pay-advance', initializeAdvancePayment);
router.post('/:id/verify-payment', verifyAdvancePayment);

// Staff / Admin Routes
router.get('/staff-view', checkRole(['admin', 'staff']), getStaffBookings);
router.put('/:id/send-quote', checkRole(['admin', 'staff']), sendQuote);
router.put('/:id/propose-alternate', checkRole(['admin', 'staff']), proposeAlternate);
router.put('/:id/status', checkRole(['admin', 'staff']), updateStatus);

export default router;
