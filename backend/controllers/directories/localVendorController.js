import LocalVendor from '../../models/directories/LocalVendor.js';
import Staff from '../../models/users/Staff.js';
import User from '../../models/users/User.js';
import { localVendorValidationSchema } from '../../validation/directoryValidation.js';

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
