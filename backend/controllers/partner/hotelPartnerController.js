import Hotel from '../../models/directories/Hotel.js';
import Room from '../../models/directories/Room.js';

// Get hotel profile for the logged in partner
export const getMyHotelProfile = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found for this partner' });
    }
    res.status(200).json({ hotel });
  } catch (error) {
    console.error('Error fetching hotel profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update hotel profile
export const updateMyHotelProfile = async (req, res) => {
  try {
    const hotel = await Hotel.findOneAndUpdate(
      { owner: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    res.status(200).json({ message: 'Hotel profile updated', hotel });
  } catch (error) {
    console.error('Error updating hotel profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all rooms for the partner's hotel
export const getMyRooms = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const rooms = await Room.find({ hotel: hotel._id });
    res.status(200).json({ rooms });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add a new room
export const addRoom = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const room = new Room({
      ...req.body,
      hotel: hotel._id
    });
    await room.save();
    res.status(201).json({ message: 'Room added successfully', room });
  } catch (error) {
    console.error('Error adding room:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a room
export const updateRoom = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const room = await Room.findOneAndUpdate(
      { _id: req.params.id, hotel: hotel._id },
      { $set: req.body },
      { new: true }
    );
    if (!room) return res.status(404).json({ message: 'Room not found' });

    res.status(200).json({ message: 'Room updated successfully', room });
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a room
export const deleteRoom = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const room = await Room.findOneAndDelete({ _id: req.params.id, hotel: hotel._id });
    if (!room) return res.status(404).json({ message: 'Room not found' });

    res.status(200).json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

import HotelBooking from '../../models/directories/HotelBooking.js';

// Get all bookings for the partner's hotel
export const getPartnerBookings = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const bookings = await HotelBooking.find({ hotel: hotel._id })
      .populate('user', 'name email phone')
      .sort('-createdAt');
      
    res.status(200).json({ success: true, bookings });
  } catch (error) {
    console.error('Error fetching partner bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get Dashboard Statistics
export const getHotelDashboardStats = async (req, res) => {
  try {
    const hotel = await Hotel.findOne({ owner: req.user._id });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    // Total rooms
    const rooms = await Room.find({ hotel: hotel._id });
    const totalRooms = rooms.reduce((sum, room) => sum + room.totalRooms, 0);

    // Active Bookings
    const activeStatuses = ['Pending Request', 'Alternate Proposed', 'Quote Sent', 'Confirmed'];
    const activeBookingsCount = await HotelBooking.countDocuments({ 
      hotel: hotel._id, 
      status: { $in: activeStatuses } 
    });

    // Total Revenue (Confirmed, Completed)
    const revenueBookings = await HotelBooking.find({ 
      hotel: hotel._id, 
      status: { $in: ['Confirmed', 'Completed'] } 
    });
    const totalRevenue = revenueBookings.reduce((sum, b) => sum + (b.quotedTotalAmount || 0), 0);

    // Recent Activity (Top 5 latest bookings)
    const recentBookings = await HotelBooking.find({ hotel: hotel._id })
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
        action: `Booking for ${b.roomsRequired} ${b.roomType ? b.roomType : 'Room(s)'}`,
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
        totalRooms,
        activeBookings: activeBookingsCount,
        revenue: totalRevenue,
        occupancyRate: totalRooms > 0 ? Math.min(100, Math.round((activeBookingsCount / totalRooms) * 100)) : 0,
        recentActivities,
        graphData
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
