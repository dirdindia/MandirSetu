import LocalVendor from '../../models/directories/LocalVendor.js';
import Staff from '../../models/users/Staff.js';
import User from '../../models/users/User.js';
import { localVendorValidationSchema } from '../../validation/directoryValidation.js';
import bcrypt from 'bcryptjs';
import { sendEmail } from '../../utils/emailService.js';

export const createLocalVendor = async (req, res) => {
  try {
    const { error } = localVendorValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    if (req.user) {
      if (req.user.role === 'admin') {
        req.body.onboardedByAdmin = req.user._id;
      } else if (req.user.role === 'staff') {
        const user = await User.findById(req.user._id);
        if (user) {
          const staffProfile = await Staff.findOne({
            $or: [{ 'contact.email': user.email }, { 'contact.phone': user.phone }]
          });
          if (staffProfile) {
            req.body.onboardedByStaff = staffProfile._id;
            if (staffProfile.employment) {
              if (staffProfile.employment.assignedMandir) req.body.mandir = staffProfile.employment.assignedMandir;
              if (staffProfile.employment.assignedDham) req.body.dham = staffProfile.employment.assignedDham;
            }
          }
        }
      }
    }

    let ownerId = null;
    if (req.body.contact && req.body.contact.email) {
      const existingUser = await User.findOne({ 
        $or: [
          { email: req.body.contact.email.toLowerCase() },
          { phone: req.body.contact.phone }
        ]
      });
      if (existingUser) {
        ownerId = existingUser._id;
        if (existingUser.role === 'user' || existingUser.role === 'vendor_partner') {
          existingUser.role = 'vendor_partner';
          
          const rawPassword = 'Vendor@' + Math.floor(1000 + Math.random() * 9000);
          const hashedPassword = await bcrypt.hash(rawPassword, 10);
          existingUser.password = hashedPassword;
          await existingUser.save();
          
          console.log(`[VENDOR_PARTNER_UPDATED] Email: ${existingUser.email}, Password: ${rawPassword}`);
          const emailContent = `
            <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
              <div style="background-color: #791916; padding: 20px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif;">Mandir Setu</h1>
              </div>
              <div style="padding: 30px; background-color: #ffffff;">
                <h2 style="color: #333333; margin-top: 0;">Welcome to Mandir Setu, ${existingUser.name || 'Partner'}!</h2>
                <p style="color: #555555; line-height: 1.6;">Your shop <strong>${req.body.shopName}</strong> has been successfully onboarded to the Mandir Setu platform.</p>
                
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin: 25px 0;">
                  <h3 style="margin-top: 0; color: #333333;">Your Vendor Partner Dashboard Credentials:</h3>
                  <p style="margin: 5px 0; color: #555555;"><strong>Login URL:</strong> <a href="http://localhost:5177" style="color: #791916;">Vendor Dashboard</a></p>
                  <p style="margin: 5px 0; color: #555555;"><strong>Email ID (Username):</strong> ${existingUser.email || req.body.contact.email}</p>
                  <p style="margin: 5px 0; color: #555555;"><strong>Password:</strong> ${rawPassword}</p>
                </div>
                
                <p style="color: #555555; line-height: 1.6;">You can now login to manage your shop profile, add products, and manage ecommerce orders.</p>
                <p style="color: #555555; line-height: 1.6; margin-bottom: 0;">With devotion,<br/><strong>The Mandir Setu Team</strong></p>
              </div>
            </div>
          `;
          sendEmail(existingUser.email || req.body.contact.email, 'Welcome to Mandir Setu - Vendor Partner Account Created', emailContent);
        }
      } else {
        const rawPassword = 'Vendor@' + Math.floor(1000 + Math.random() * 9000);
        const hashedPassword = await bcrypt.hash(rawPassword, 10);
        
        const newUser = new User({
          email: req.body.contact.email.toLowerCase(),
          phone: req.body.contact.phone,
          name: req.body.ownerName || req.body.shopName,
          password: hashedPassword,
          role: 'vendor_partner'
        });
        await newUser.save();
        ownerId = newUser._id;
        
        console.log(`[VENDOR_PARTNER_CREATED] Email: ${newUser.email}, Password: ${rawPassword}`);
        
        const emailContent = `
          <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #791916; padding: 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-family: 'Georgia', serif;">Mandir Setu</h1>
            </div>
            <div style="padding: 30px; background-color: #ffffff;">
              <h2 style="color: #333333; margin-top: 0;">Welcome to Mandir Setu, ${newUser.name}!</h2>
              <p style="color: #555555; line-height: 1.6;">Your shop <strong>${req.body.shopName}</strong> has been successfully onboarded to the Mandir Setu platform.</p>
              
              <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin: 25px 0;">
                <h3 style="margin-top: 0; color: #333333;">Your Vendor Partner Dashboard Credentials:</h3>
                <p style="margin: 5px 0; color: #555555;"><strong>Login URL:</strong> <a href="http://localhost:5177" style="color: #791916;">Vendor Dashboard</a></p>
                <p style="margin: 5px 0; color: #555555;"><strong>Email ID (Username):</strong> ${newUser.email}</p>
                <p style="margin: 5px 0; color: #555555;"><strong>Password:</strong> ${rawPassword}</p>
              </div>
              
              <p style="color: #555555; line-height: 1.6;">You can now login to manage your shop profile, add products, and manage ecommerce orders.</p>
              
              <p style="color: #555555; line-height: 1.6; margin-bottom: 0;">With devotion,<br/><strong>The Mandir Setu Team</strong></p>
            </div>
          </div>
        `;
        
        sendEmail(newUser.email, 'Welcome to Mandir Setu - Vendor Partner Account Created', emailContent);
      }
    }

    if (ownerId) {
      req.body.owner = ownerId;
    }

    const vendor = new LocalVendor(req.body);
    await vendor.save();
    
    res.status(201).json({ message: 'Local Vendor onboarded successfully', data: vendor });
  } catch (error) {
    console.error('Error creating local vendor:', error);
    res.status(500).json({ message: 'Server error while onboarding local vendor' });
  }
};

export const getLocalVendors = async (req, res) => {
  try {
    const { mandir, dham, page, limit } = req.query;
    const filter = {};
    if (mandir) filter.mandir = mandir;
    if (dham) filter.dham = dham;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const totalItems = await LocalVendor.countDocuments(filter);
    const vendors = await LocalVendor.find(filter)
      .populate('mandir', 'name')
      .populate('dham', 'name')
      .populate('onboardedByStaff', 'name contact.phone')
      .populate('onboardedByAdmin', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      data: vendors,
      totalPages: Math.ceil(totalItems / limitNum),
      currentPage: pageNum,
      totalItems
    });
  } catch (error) {
    console.error('Error getting local vendors:', error);
    res.status(500).json({ message: 'Server error while fetching local vendors' });
  }
};

export const getLocalVendorById = async (req, res) => {
  try {
    const vendor = await LocalVendor.findById(req.params.id)
      .populate('mandir', 'name')
      .populate('dham', 'name')
      .populate('onboardedByStaff', 'name contact.phone')
      .populate('onboardedByAdmin', 'name phone');
    if (!vendor) {
      return res.status(404).json({ message: 'Local Vendor not found' });
    }
    res.status(200).json({ data: vendor });
  } catch (error) {
    console.error('Error getting local vendor:', error);
    res.status(500).json({ message: 'Server error while fetching local vendor' });
  }
};

export const updateLocalVendor = async (req, res) => {
  try {
    const { error } = localVendorValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const vendor = await LocalVendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!vendor) {
      return res.status(404).json({ message: 'Local Vendor not found' });
    }
    res.status(200).json({ message: 'Local Vendor updated successfully', data: vendor });
  } catch (error) {
    console.error('Error updating local vendor:', error);
    res.status(500).json({ message: 'Server error while updating local vendor' });
  }
};

export const deleteLocalVendor = async (req, res) => {
  try {
    const vendor = await LocalVendor.findByIdAndDelete(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Local Vendor not found' });
    }
    res.status(200).json({ message: 'Local Vendor deleted successfully' });
  } catch (error) {
    console.error('Error deleting local vendor:', error);
    res.status(500).json({ message: 'Server error while deleting local vendor' });
  }
};
