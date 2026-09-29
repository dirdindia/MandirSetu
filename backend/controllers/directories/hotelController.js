import Hotel from '../../models/directories/Hotel.js';
import Staff from '../../models/users/Staff.js';
import User from '../../models/users/User.js';
import { hotelValidationSchema } from '../../validation/directoryValidation.js';

import bcrypt from 'bcryptjs';
import { sendEmail } from '../../utils/emailService.js';

export const createHotel = async (req, res) => {
  try {
    const { error } = hotelValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    if (req.user) {
      if (req.user.role === 'admin') {
        req.body.onboardedByAdmin = req.user._id;
      } else if (req.user.role === 'staff' || req.user.role === 'admin_staff') {
        const user = await User.findById(req.user._id);
        if (user) {
          const staffProfile = await Staff.findOne({
            $or: [{ user: user._id }, { 'contact.email': user.email }, { 'contact.phone': user.phone }]
          });
          if (staffProfile) {
            req.body.onboardedBy = staffProfile._id;
            if (staffProfile.employment) {
              if (staffProfile.employment.assignedMandir) req.body.mandir = staffProfile.employment.assignedMandir;
              if (staffProfile.employment.assignedDham) req.body.dham = staffProfile.employment.assignedDham;
            }
          }
        }
      }
    }

    // Check if email is provided to create hotel_partner account
    let ownerId = null;
    if (req.body.contact && req.body.contact.email) {
      const existingUser = await User.findOne({ email: req.body.contact.email.toLowerCase() });
      if (existingUser) {
        ownerId = existingUser._id;
        // Optionally update role if not already hotel_partner or admin
        if (existingUser.role === 'user') {
          existingUser.role = 'hotel_partner';
          await existingUser.save();
        }
      } else {
        const rawPassword = 'Hotel@' + Math.floor(1000 + Math.random() * 9000); // e.g., Hotel@1234
        const hashedPassword = await bcrypt.hash(rawPassword, 10);
        
        const newUser = new User({
          email: req.body.contact.email.toLowerCase(),
          phone: req.body.contact.phone,
          name: req.body.contact.managerName || req.body.name,
          password: hashedPassword,
          role: 'hotel_partner'
        });
        await newUser.save();
        ownerId = newUser._id;
        
        // Send email/SMS to hotel partner with credentials (email, rawPassword)
        console.log(`[HOTEL_PARTNER_CREATED] Email: ${newUser.email}, Password: ${rawPassword}`);
        
        const emailContent = `
          <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #791916; padding: 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif;">Mandir Setu</h1>
            </div>
            <div style="padding: 30px; background-color: #ffffff;">
              <h2 style="color: #333333; margin-top: 0;">Welcome to Mandir Setu, ${newUser.name}!</h2>
              <p style="color: #555555; line-height: 1.6;">Your hotel <strong>${req.body.name}</strong> has been successfully onboarded to the Mandir Setu platform.</p>
              
              <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin: 25px 0;">
                <h3 style="margin-top: 0; color: #333333;">Your Hotel Partner Dashboard Credentials:</h3>
                <p style="margin: 5px 0; color: #555555;"><strong>Login URL:</strong> <a href="http://localhost:5176" style="color: #791916;">Partner Dashboard</a></p>
                <p style="margin: 5px 0; color: #555555;"><strong>Email ID (Username):</strong> ${newUser.email}</p>
                <p style="margin: 5px 0; color: #555555;"><strong>Password:</strong> ${rawPassword}</p>
              </div>
              
              <p style="color: #555555; line-height: 1.6;">You can now login to manage your hotel profile, add rooms, and accept bookings from devotees.</p>
              
              <p style="color: #555555; line-height: 1.6; margin-bottom: 0;">With devotion,<br/><strong>The Mandir Setu Team</strong></p>
            </div>
          </div>
        `;
        
        // Fire and forget email
        sendEmail(newUser.email, 'Welcome to Mandir Setu - Partner Account Created', emailContent);
      }
    }

    if (ownerId) {
      req.body.owner = ownerId;
    }

    const hotel = new Hotel(req.body);
    await hotel.save();
    
    res.status(201).json({ message: 'Hotel onboarded successfully', hotel });
  } catch (error) {
    console.error('Error creating hotel:', error);
    res.status(500).json({ message: 'Server error while onboarding hotel' });
  }
};

export const getHotels = async (req, res) => {
  try {
    const { mandir, dham, page, limit } = req.query;
    const filter = {};
    if (mandir) filter.mandir = mandir;
    if (dham) filter.dham = dham;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const totalItems = await Hotel.countDocuments(filter);
    const hotels = await Hotel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      data: hotels,
      totalPages: Math.ceil(totalItems / limitNum),
      currentPage: pageNum,
      totalItems
    });
  } catch (error) {
    console.error('Error fetching hotels:', error);
    res.status(500).json({ message: 'Server error while fetching hotels' });
  }
};

import Room from '../../models/directories/Room.js';

export const getHotelById = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id)
      .populate('mandir', 'name location')
      .populate('dham', 'name location');
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    
    // Fetch rooms associated with this hotel
    const rooms = await Room.find({ hotel: hotel._id, isAvailable: true });
    
    // Return hotel with rooms
    const hotelObj = hotel.toObject();
    hotelObj.rooms = rooms;
    
    res.status(200).json(hotelObj);
  } catch (error) {
    console.error('Error fetching hotel details:', error);
    res.status(500).json({ message: 'Server error while fetching hotel details' });
  }
};

export const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findByIdAndUpdate(id, req.body, { new: true });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    res.status(200).json({ message: 'Hotel updated successfully', hotel });
  } catch (error) {
    console.error('Error updating hotel:', error);
    res.status(500).json({ message: 'Server error while updating hotel' });
  }
};

export const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findByIdAndDelete(id);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    res.status(200).json({ message: 'Hotel deleted successfully' });
  } catch (error) {
    console.error('Error deleting hotel:', error);
    res.status(500).json({ message: 'Server error while deleting hotel' });
  }
};
