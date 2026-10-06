import express from 'express';
import {
  getMyVendorProfile,
  updateMyVendorProfile,
  getMyProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getVendorOrders,
  getVendorDashboardStats,
  getMyCategories,
  addCategory,
  updateCategory,
  deleteCategory
} from '../../controllers/partner/vendorPartnerController.js';
import verifyToken from '../../middleware/verifyToken.js';

const router = express.Router();

// All routes require vendor authentication
router.use(verifyToken);

// Vendor Profile
router.route('/profile')
  .get(getMyVendorProfile)
  .put(updateMyVendorProfile);

// Dashboard stats
router.get('/dashboard-stats', getVendorDashboardStats);

// Products
router.route('/products')
  .get(getMyProducts)
  .post(addProduct);

router.route('/products/:id')
  .put(updateProduct)
  .delete(deleteProduct);

// Orders
router.get('/orders', getVendorOrders);

// Categories
router.route('/categories')
  .get(getMyCategories)
  .post(addCategory);

router.route('/categories/:id')
  .put(updateCategory)
  .delete(deleteCategory);

export default router;
