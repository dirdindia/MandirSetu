import express from 'express';
import { 
  createLocalVendor, 
  getLocalVendors, 
  getLocalVendorById, 
  updateLocalVendor, 
  deleteLocalVendor 
} from '../../controllers/directories/localVendorController.js';
import verifyToken from '../../middleware/verifyToken.js';

const router = express.Router();

// Routes
router.post('/', verifyToken, createLocalVendor);
router.get('/', getLocalVendors);
router.get('/:id', getLocalVendorById);
router.put('/:id', verifyToken, updateLocalVendor);
router.delete('/:id', verifyToken, deleteLocalVendor);

export default router;
