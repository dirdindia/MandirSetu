import Restaurant from '../../models/directories/Restaurant.js';
import Dish from '../../models/directories/Dish.js';

// Get restaurant profile for the logged in partner
export const getMyrestaurantProfile = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'restaurant not found for this partner' });
    }
    res.status(200).json({ restaurant });
  } catch (error) {
    console.error('Error fetching restaurant profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update restaurant profile
export const updateMyrestaurantProfile = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOneAndUpdate(
      { owner: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!restaurant) {
      return res.status(404).json({ message: 'restaurant not found' });
    }
    res.status(200).json({ message: 'restaurant profile updated', restaurant });
  } catch (error) {
    console.error('Error updating restaurant profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all dishs for the partner's restaurant
export const getMydishs = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

    const dishs = await Dish.find({ restaurant: restaurant._id });
    res.status(200).json({ dishs });
  } catch (error) {
    console.error('Error fetching dishs:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add a new dish
export const adddish = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

    const dish = new Dish({
      ...req.body,
      restaurant: restaurant._id
    });
    await dish.save();
    res.status(201).json({ message: 'dish added successfully', dish });
  } catch (error) {
    console.error('Error adding dish:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a dish
export const updatedish = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

    const dish = await Dish.findOneAndUpdate(
      { _id: req.params.id, restaurant: restaurant._id },
      { $set: req.body },
      { new: true }
    );
    if (!dish) return res.status(404).json({ message: 'dish not found' });

    res.status(200).json({ message: 'dish updated successfully', dish });
  } catch (error) {
    console.error('Error updating dish:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a dish
export const deletedish = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

    const dish = await Dish.findOneAndDelete({ _id: req.params.id, restaurant: restaurant._id });
    if (!dish) return res.status(404).json({ message: 'dish not found' });

    res.status(200).json({ message: 'dish deleted successfully' });
  } catch (error) {
    console.error('Error deleting dish:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

import restaurantBooking from '../../models/directories/restaurantBooking.js';

// Get all bookings for the partner's restaurant
export const getPartnerBookings = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

    const bookings = await restaurantBooking.find({ restaurant: restaurant._id })
      .populate('user', 'name email phone')
      .sort('-createdAt');
      
    res.status(200).json({ success: true, bookings });
  } catch (error) {
    console.error('Error fetching partner bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get Dashboard Statistics
export const getrestaurantDashboardStats = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'restaurant not found' });

    // Total dishs
    const dishs = await Dish.find({ restaurant: restaurant._id });
    const totaldishs = dishs.reduce((sum, dish) => sum + dish.totaldishs, 0);

    // Active Bookings
    const activeStatuses = ['Pending Request', 'Alternate Proposed', 'Quote Sent', 'Confirmed'];
    const activeBookingsCount = await restaurantBooking.countDocuments({ 
      restaurant: restaurant._id, 
      status: { $in: activeStatuses } 
    });

    // Total Revenue (Confirmed, Completed)
    const revenueBookings = await restaurantBooking.find({ 
      restaurant: restaurant._id, 
      status: { $in: ['Confirmed', 'Completed'] } 
    });
    const totalRevenue = revenueBookings.reduce((sum, b) => sum + (b.quotedTotalAmount || 0), 0);

    // Recent Activity (Top 5 latest bookings)
    const recentBookings = await restaurantBooking.find({ restaurant: restaurant._id })
      .populate('user', 'name')
      .sort('-createdAt')
      .limit(5);

    const recentActivities = recentBookings.map(b => {
      // Calculate time ago roughly
      const diffInHours = Math.floor((new Date() - new Date(b.createdAt)) / (1000 * 60 * 60));
      const timeStr = diffInHours === 0 ? 'Just now' : diffInHours < 24 ? `${diffInHours} hours ago` : `${Math.floor(diffInHours/24)} days ago`;
      
      return {
        id: b._id,
        user: b.user?.name || 'Unknown',
        action: `Booking for ${b.dishsRequired} ${b.dishType ? b.dishType : 'dish(s)'}`,
        time: timeStr,
        status: b.status
      };
    });

    // Graph Data (dummy/mock representation with actual total)
    const graphData = [
      { name: 'Jan', revenue: 0, bookings: 0 },
      { name: 'Feb', revenue: 0, bookings: 0 },
      { name: 'Mar', revenue: 0, bookings: 0 },
      { name: 'Apr', revenue: 0, bookings: 0 },
      { name: 'May', revenue: totalRevenue > 0 ? Math.round(totalRevenue * 0.3) : 0, bookings: activeBookingsCount > 0 ? Math.round(activeBookingsCount * 0.3) : 0 },
      { name: 'Jun', revenue: totalRevenue > 0 ? Math.round(totalRevenue * 0.4) : 0, bookings: activeBookingsCount > 0 ? Math.round(activeBookingsCount * 0.4) : 0 },
      { name: 'Jul', revenue: totalRevenue, bookings: activeBookingsCount },
    ];

    res.status(200).json({
      success: true,
      stats: {
        totaldishs,
        activeBookings: activeBookingsCount,
        revenue: totalRevenue,
        occupancyRate: totaldishs > 0 ? Math.min(100, Math.round((activeBookingsCount / totaldishs) * 100)) : 0,
        recentActivities,
        graphData
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
