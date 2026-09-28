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

import HotelBooking from '../../models/ecommerce/HotelBooking.js';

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
