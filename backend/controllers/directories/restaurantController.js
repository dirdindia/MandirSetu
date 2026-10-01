import Restaurant from '../../models/directories/Restaurant.js';
import Staff from '../../models/users/Staff.js';
import User from '../../models/users/User.js';
import { restaurantValidationSchema } from '../../validation/directoryValidation.js';
import bcrypt from 'bcryptjs';
import { sendEmail } from '../../utils/emailService.js';
import Dish from '../../models/directories/Dish.js';

export const createRestaurant = async (req, res) => {
  try {
    const { error } = restaurantValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    if (req.user && req.user.role === 'staff') {
      const user = await User.findById(req.user._id);
      if (user) {
        const staffProfile = await Staff.findOne({
          $or: [{ 'contact.email': user.email }, { 'contact.phone': user.phone }]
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

    let ownerId = null;
    if (req.body.contact && req.body.contact.email) {
      const emailLower = req.body.contact.email.toLowerCase();
      const phone = req.body.contact.phone;
      const existingUser = await User.findOne({ 
        $or: [
          { email: emailLower },
          ...(phone ? [{ phone }] : [])
        ]
      });
      if (existingUser) {
        ownerId = existingUser._id;
        if (existingUser.role === 'user') {
          existingUser.role = 'restaurant_partner';
          await existingUser.save();
        }
      } else {
        const rawPassword = 'Rest@' + Math.floor(1000 + Math.random() * 9000);
        const hashedPassword = await bcrypt.hash(rawPassword, 10);
        
        const newUser = new User({
          email: req.body.contact.email.toLowerCase(),
          phone: req.body.contact.phone,
          name: req.body.contact.managerName || req.body.name,
          password: hashedPassword,
          role: 'restaurant_partner'
        });
        await newUser.save();
        ownerId = newUser._id;
        
        const emailContent = `
          <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #791916; padding: 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif;">Mandir Setu</h1>
            </div>
            <div style="padding: 30px; background-color: #ffffff;">
              <h2 style="color: #333333; margin-top: 0;">Welcome to Mandir Setu, ${newUser.name}!</h2>
              <p style="color: #555555; line-height: 1.6;">Your restaurant/kitchen <strong>${req.body.name}</strong> has been successfully onboarded.</p>
              
              <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin: 25px 0;">
                <h3 style="margin-top: 0; color: #333333;">Your Partner Dashboard Credentials:</h3>
                <p style="margin: 5px 0; color: #555555;"><strong>Login URL:</strong> <a href="http://localhost:5176" style="color: #791916;">Partner Dashboard</a></p>
                <p style="margin: 5px 0; color: #555555;"><strong>Email ID:</strong> ${newUser.email}</p>
                <p style="margin: 5px 0; color: #555555;"><strong>Password:</strong> ${rawPassword}</p>
              </div>
              
              <p style="color: #555555; line-height: 1.6;">You can now login to manage your restaurant profile and prasadam bookings.</p>
            </div>
          </div>
        `;
        
        sendEmail(newUser.email, 'Welcome to Mandir Setu - Partner Account Created', emailContent);
      }
    }
    
    if (ownerId) req.body.owner = ownerId;

    const restaurant = new Restaurant(req.body);
    await restaurant.save();
    
    res.status(201).json({ message: 'Restaurant onboarded successfully', restaurant });
  } catch (error) {
    console.error('Error creating restaurant:', error);
    res.status(500).json({ message: 'Server error while onboarding restaurant' });
  }
};

export const getRestaurants = async (req, res) => {
  try {
    const { mandir, dham, page, limit } = req.query;
    const filter = {};
    if (mandir) filter.mandir = mandir;
    if (dham) filter.dham = dham;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const totalItems = await Restaurant.countDocuments(filter);
    const restaurants = await Restaurant.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      data: restaurants,
      totalPages: Math.ceil(totalItems / limitNum),
      currentPage: pageNum,
      totalItems
    });
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    res.status(500).json({ message: 'Server error while fetching restaurants' });
  }
};

export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .populate('mandir', 'name location')
      .populate('dham', 'name location');
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    
    const dishes = await Dish.find({ restaurant: req.params.id, isAvailable: true });
    const restaurantData = restaurant.toObject();
    restaurantData.dishes = dishes;

    res.status(200).json(restaurantData);
  } catch (error) {
    console.error('Error fetching restaurant details:', error);
    res.status(500).json({ message: 'Server error while fetching restaurant details' });
  }
};

export const updateRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurant = await Restaurant.findByIdAndUpdate(id, req.body, { new: true });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    res.status(200).json({ message: 'Restaurant updated successfully', restaurant });
  } catch (error) {
    console.error('Error updating restaurant:', error);
    res.status(500).json({ message: 'Server error while updating restaurant' });
  }
};

export const deleteRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurant = await Restaurant.findByIdAndDelete(id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    res.status(200).json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    console.error('Error deleting restaurant:', error);
    res.status(500).json({ message: 'Server error while deleting restaurant' });
  }
};
