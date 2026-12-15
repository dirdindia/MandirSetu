import Mandir from '../../models/core/Mandir.js';
import { createNotification } from '../../controllers/system/notificationController.js';
import { mandirDhamValidationSchema } from '../../validation/directoryValidation.js';

const escapeRegex = (val) => val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeMandirName = (name) => (name || '').trim().replace(/\s+/g, ' ');

const findDuplicateMandirByName = async (name, excludeId = null) => {
  const normalized = normalizeMandirName(name);
  if (!normalized) return null;
  const pattern = normalized.split(' ').map(escapeRegex).join('\\s+');
  const query = { name: { $regex: new RegExp(`^\\s*${pattern}\\s*$`, 'i') } };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  return Mandir.findOne(query).select('_id name');
};

export const createMandir = async (req, res) => {
  try {
    const { 
      name, establishedYear, mainDeity, description, 
      address, city, state, pincode, 
      phone, email, website,
      profilePic, gallery, latitude, longitude,
      category, affiliationType, dham, schedule, howToReach,
      bestTimeToVisit, placesToVisitNear, majorFestivals,
      mandirSetuTip, religiousImportance,
      aartiTimings, visitorInformation, darshanTimings, placementOnTop
    } = req.body;

    // Joi validation
    const { error } = mandirDhamValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const normalizedName = normalizeMandirName(name);
    const existingMandir = await findDuplicateMandirByName(normalizedName);
    if (existingMandir) {
      return res.status(409).json({
        message: `A mandir with the name "${existingMandir.name}" already exists.`
      });
    }

    const newMandir = new Mandir({
      name: normalizedName,
      establishedYear,
      mainDeity,
      category,
      affiliationType: affiliationType || 'individual',
      dham: affiliationType === 'dham' ? dham : undefined,
      description,
      schedule,
      howToReach,
      location: {
        address,
        city,
        state,
        pincode,
      },
      contact: {
        phone,
        email,
        website,
      },
      profilePic,
      gallery,
      bestTimeToVisit,
      placesToVisitNear,
      majorFestivals,
      mandirSetuTip,
      religiousImportance,
      aartiTimings,
      visitorInformation,
      darshanTimings,
      placementOnTop: Boolean(placementOnTop),
      geolocation: {
        latitude,
        longitude
      }
    });

    const savedMandir = await newMandir.save();
    
    // Create notification
    await createNotification(
      'New Mandir Onboarded',
      `The temple "${name}" in ${city} has been successfully added to the platform.`,
      'success',
      '/onboard-mandir' // Or perhaps a view link in the future
    );

    res.status(201).json({
      message: 'Mandir onboarded successfully',
      mandir: savedMandir
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const buildMandirFilter = (query) => {
  const filter = {};
  if (query.sect && query.sect !== 'all') {
    filter.category = query.sect;
  }
  if (query.dham) {
    filter.dham = query.dham;
  }
  if (query.independent === 'true') {
    filter.$or = [
      { affiliationType: 'individual' },
      { affiliationType: { $exists: false } },
      { dham: { $exists: false } }
    ];
  }
  if (query.state) {
    filter['location.state'] = {
      $regex: new RegExp(`^\\s*${escapeRegex(query.state.trim())}\\s*$`, 'i')
    };
  }
  if (query.city) {
    filter['location.city'] = {
      $regex: new RegExp(`^\\s*${escapeRegex(query.city.trim())}\\s*$`, 'i')
    };
  }
  return filter;
};

export const getMandirs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = buildMandirFilter(req.query);

    const totalItems = await Mandir.countDocuments(filter);
    const mandirs = await Mandir.find(filter).sort({ placementOnTop: -1, createdAt: -1 }).skip(skip).limit(limit);

    res.status(200).json({
      data: mandirs,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Aggregate distinct states and their corresponding cities from Mandir documents.
 */
export const getMandirLocations = async (req, res) => {
  try {
    const matchStage = buildMandirFilter({
      sect: req.query.sect,
      dham: req.query.dham,
      independent: req.query.independent
    });

    const pipeline = [
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $project: {
          stateRaw: { $trim: { input: { $ifNull: ['$location.state', ''] } } },
          cityRaw: { $trim: { input: { $ifNull: ['$location.city', ''] } } }
        }
      },
      {
        $match: {
          $or: [{ stateRaw: { $ne: '' } }, { cityRaw: { $ne: '' } }]
        }
      },
      {
        $group: {
          _id: { $toLower: '$stateRaw' },
          state: { $first: '$stateRaw' },
          cities: { $addToSet: '$cityRaw' }
        }
      },
      { $sort: { state: 1 } }
    ];

    const aggregated = await Mandir.aggregate(pipeline);
    const allCityMap = new Map();
    const states = [];

    for (const row of aggregated) {
      const cityMap = new Map();
      for (const rawCity of row.cities || []) {
        const trimmed = (rawCity || '').trim();
        if (!trimmed) continue;
        const key = trimmed.toLowerCase();
        if (!cityMap.has(key)) cityMap.set(key, trimmed);
        if (!allCityMap.has(key)) allCityMap.set(key, trimmed);
      }

      if (row.state) {
        states.push({
          state: row.state,
          cities: Array.from(cityMap.values()).sort((a, b) => a.localeCompare(b))
        });
      }
    }

    states.sort((a, b) => a.state.localeCompare(b.state));
    const allCities = Array.from(allCityMap.values()).sort((a, b) => a.localeCompare(b));

    res.status(200).json({ states, allCities });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMandirById = async (req, res) => {
  try {
    const mandir = await Mandir.findById(req.params.id);
    if (!mandir) {
      return res.status(404).json({ message: 'Mandir not found' });
    }
    res.status(200).json(mandir);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateMandir = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name, establishedYear, mainDeity, description, 
      address, city, state, pincode, 
      phone, email, website,
      profilePic, gallery, latitude, longitude,
      category, affiliationType, dham, schedule, howToReach,
      bestTimeToVisit, placesToVisitNear, majorFestivals,
      mandirSetuTip, religiousImportance,
      aartiTimings, visitorInformation, darshanTimings, placementOnTop
    } = req.body;

    const { error } = mandirDhamValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const normalizedName = normalizeMandirName(name);
    const existingMandir = await findDuplicateMandirByName(normalizedName, id);
    if (existingMandir) {
      return res.status(409).json({
        message: `A mandir with the name "${existingMandir.name}" already exists.`
      });
    }

    const updatedMandir = await Mandir.findByIdAndUpdate(
      id,
      {
        name: normalizedName, establishedYear, mainDeity, category, 
        affiliationType: affiliationType || 'individual',
        dham: affiliationType === 'dham' ? dham : undefined,
        description, schedule, howToReach,
        location: { address, city, state, pincode },
        contact: { phone, email, website },
        profilePic, gallery,
        bestTimeToVisit, placesToVisitNear, majorFestivals,
        mandirSetuTip, religiousImportance,
        aartiTimings, visitorInformation, darshanTimings,
        placementOnTop: Boolean(placementOnTop),
        geolocation: { latitude, longitude }
      },
      { new: true }
    );

    if (!updatedMandir) return res.status(404).json({ message: 'Mandir not found' });
    
    res.status(200).json({ message: 'Mandir updated successfully', mandir: updatedMandir });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteMandir = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedMandir = await Mandir.findByIdAndDelete(id);
    if (!deletedMandir) return res.status(404).json({ message: 'Mandir not found' });
    res.status(200).json({ message: 'Mandir deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMandirFullDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const type = req.query.type || 'overview';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (type === 'overview') {
      const mandir = await Mandir.findById(id);
      if (!mandir) return res.status(404).json({ message: 'Mandir not found' });
      return res.status(200).json(mandir);
    }

    let ModelToFetch;
    let populateField = 'onboardedBy';
    let queryField = 'mandir';
    
    switch(type) {
      case 'hotels':
        ModelToFetch = (await import('../../models/directories/Hotel.js')).default;
        break;
      case 'restaurants':
        ModelToFetch = (await import('../../models/directories/Restaurant.js')).default;
        break;
      case 'ashrams':
        ModelToFetch = (await import('../../models/directories/Ashram.js')).default;
        break;
      case 'categories':
        ModelToFetch = (await import('../../models/ecommerce/Category.js')).default;
        populateField = 'onboardedBy';
        queryField = 'mandir_id';
        break;
      case 'products':
        ModelToFetch = (await import('../../models/ecommerce/Product.js')).default;
        populateField = [
          { path: 'category', select: 'name' },
          { path: 'onboardedBy', select: 'name contact' }
        ];
        queryField = 'mandir_id';
        break;
      case 'orders':
        ModelToFetch = (await import('../../models/ecommerce/Order.js')).default;
        populateField = null; // Can populate items.product_id if needed, but keeping simple for now
        queryField = 'items.mandir_id';
        break;
      default:
        return res.status(400).json({ message: 'Invalid type requested' });
    }

    const query = { [queryField]: id };
    const totalItems = await ModelToFetch.countDocuments(query);
    let itemsQuery = ModelToFetch.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);
    
    if (populateField) {
      if (Array.isArray(populateField)) {
        populateField.forEach(field => {
          itemsQuery = itemsQuery.populate(field.path, field.select);
        });
      } else {
        itemsQuery = itemsQuery.populate(populateField, 'name email contact');
      }
    }
    
    const items = await itemsQuery;

    res.status(200).json({
      data: items,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
