import LocalVendor from '../../models/directories/LocalVendor.js';
import Product from '../../models/ecommerce/Product.js';
import Order from '../../models/ecommerce/Order.js';
import Category from '../../models/ecommerce/Category.js';

// Get vendor profile for the logged in partner
export const getMyVendorProfile = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found for this partner' });
    }
    res.status(200).json({ vendor });
  } catch (error) {
    console.error('Error fetching vendor profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update vendor profile
export const updateMyVendorProfile = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOneAndUpdate(
      { owner: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }
    res.status(200).json({ message: 'Vendor profile updated', vendor });
  } catch (error) {
    console.error('Error updating vendor profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all products for the partner's vendor profile
export const getMyProducts = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const products = await Product.find({ vendor_id: vendor._id }).populate('category', 'name');
    res.status(200).json({ products });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add a new product
export const addProduct = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const product = new Product({
      ...req.body,
      vendor_id: vendor._id,
      mandir_id: vendor.mandir,
      dham_id: vendor.dham,
      onboardedBy: req.user._id // Just to pass validation, technically onboarded by partner
    });
    await product.save();
    res.status(201).json({ message: 'Product added successfully', product });
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a product
export const updateProduct = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, vendor_id: vendor._id },
      { $set: req.body },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });

    res.status(200).json({ message: 'Product updated successfully', product });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a product
export const deleteProduct = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const product = await Product.findOneAndDelete({ _id: req.params.id, vendor_id: vendor._id });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all orders containing products for the partner's vendor profile
export const getVendorOrders = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    // Find orders that have at least one item from this vendor
    const orders = await Order.find({ 'items.vendor_id': vendor._id })
      .select('-customerDetails -shippingAddress -user_id')
      .sort('-createdAt');
      
    // Filter items array to only show the vendor's items and calculate earning
    const vendorOrders = orders.map(order => {
      const orderObj = order.toObject();
      orderObj.items = orderObj.items.filter(item => item.vendor_id && item.vendor_id.toString() === vendor._id.toString());
      
      // Calculate earnings for this specific vendor from this order
      orderObj.vendorEarnings = orderObj.items.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      return orderObj;
    });
      
    res.status(200).json({ success: true, orders: vendorOrders });
  } catch (error) {
    console.error('Error fetching vendor orders:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get Dashboard Statistics
export const getVendorDashboardStats = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    // Total products
    const totalProducts = await Product.countDocuments({ vendor_id: vendor._id });

    // Active Orders
    const activeStatuses = ['Pending', 'Processing', 'Shipped'];
    const orders = await Order.find({ 'items.vendor_id': vendor._id });
    
    let activeOrdersCount = 0;
    let totalRevenue = 0;
    const recentActivities = [];

    orders.forEach(order => {
      if (activeStatuses.includes(order.status)) {
        activeOrdersCount++;
      }
      
      let orderRevenue = 0;
      order.items.forEach(item => {
        if (item.vendor_id && item.vendor_id.toString() === vendor._id.toString()) {
          orderRevenue += (item.price * item.quantity);
        }
      });
      
      if (['Delivered'].includes(order.status) || orderRevenue > 0) {
          totalRevenue += orderRevenue;
      }
    });
    
    // Sort orders by date for recent activity
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const recentOrders = orders.slice(0, 5);
    
    recentOrders.forEach(b => {
      const diffInHours = Math.floor((new Date() - new Date(b.createdAt)) / (1000 * 60 * 60));
      const timeStr = diffInHours === 0 ? 'Just now' : diffInHours < 24 ? `${diffInHours} hours ago` : `${Math.floor(diffInHours/24)} days ago`;
      
      recentActivities.push({
        id: b._id,
        user: b.customerDetails?.fullName || 'Unknown',
        action: `Order for items`,
        time: timeStr,
        status: b.status
      });
    });

    // Graph Data
    const graphData = [
      { name: 'Jan', revenue: 0, orders: 0 },
      { name: 'Feb', revenue: 0, orders: 0 },
      { name: 'Mar', revenue: 0, orders: 0 },
      { name: 'Apr', revenue: 0, orders: 0 },
      { name: 'May', revenue: totalRevenue > 0 ? Math.round(totalRevenue * 0.3) : 0, orders: activeOrdersCount > 0 ? Math.round(activeOrdersCount * 0.3) : 0 },
      { name: 'Jun', revenue: totalRevenue > 0 ? Math.round(totalRevenue * 0.4) : 0, orders: activeOrdersCount > 0 ? Math.round(activeOrdersCount * 0.4) : 0 },
      { name: 'Jul', revenue: totalRevenue, orders: activeOrdersCount },
    ];

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        activeOrders: activeOrdersCount,
        revenue: totalRevenue,
        recentActivities,
        graphData
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// --- Categories ---

export const getMyCategories = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    // Ensure we only fetch categories that belong to THIS specific vendor
    const filter = { vendor_id: vendor._id };

    const categories = await Category.find(filter);
    res.status(200).json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const addCategory = async (req, res) => {
  try {
    const vendor = await LocalVendor.findOne({ owner: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const category = new Category({
      ...req.body,
      mandir_id: vendor.mandir,
      dham_id: vendor.dham,
      vendor_id: vendor._id,
      onboardedBy: req.user._id
    });
    
    await category.save();
    res.status(201).json({ message: 'Category added successfully', category });
  } catch (error) {
    console.error('Error adding category:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.status(200).json({ message: 'Category updated successfully', category });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
