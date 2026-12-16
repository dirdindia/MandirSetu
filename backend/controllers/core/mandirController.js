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
      country, address, city, state, pincode, 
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
        country: (country || 'India').trim(),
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
  const andConditions = [];

  const categoryFilter = query.sect || query.category;
  if (categoryFilter && categoryFilter !== 'all') {
    const normalizedCat = categoryFilter.trim().toLowerCase();
    if (normalizedCat === 'shaktipith') {
      filter.category = { $regex: /^\s*(shaktipith|shakti)\s*$/i };
    } else {
      filter.category = {
        $regex: new RegExp(`^\\s*${escapeRegex(categoryFilter.trim())}\\s*$`, 'i')
      };
    }
  }
  if (query.dham) {
    filter.dham = query.dham;
  }
  if (query.independent === 'true') {
    andConditions.push({
      $or: [
        { affiliationType: 'individual' },
        { affiliationType: { $exists: false } },
        { dham: { $exists: false } }
      ]
    });
  }
  if (query.country) {
    const trimmedCountry = query.country.trim();
    if (trimmedCountry.toLowerCase() === 'india') {
      andConditions.push({
        $or: [
          { 'location.country': { $regex: new RegExp('^\\s*india\\s*$', 'i') } },
          { 'location.country': { $exists: false } },
          { 'location.country': '' }
        ]
      });
    } else {
      filter['location.country'] = {
        $regex: new RegExp(`^\\s*${escapeRegex(trimmedCountry)}\\s*$`, 'i')
      };
    }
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
  if (query.search && query.search.trim()) {
    const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
    andConditions.push({
      $or: [
        { name: searchRegex },
        { mainDeity: searchRegex },
        { 'location.city': searchRegex },
        { 'location.state': searchRegex },
        { 'location.country': searchRegex },
        { 'contact.phone': searchRegex }
      ]
    });
  }

  if (andConditions.length > 0) {
    filter.$and = andConditions;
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
 * Aggregate distinct countries, states, and their corresponding cities from Mandir documents.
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
          countryRaw: {
            $let: {
              vars: { trimmedCountry: { $trim: { input: { $ifNull: ['$location.country', ''] } } } },
              in: { $cond: [{ $eq: ['$$trimmedCountry', ''] }, 'India', '$$trimmedCountry'] }
            }
          },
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
          _id: {
            country: { $toLower: '$countryRaw' },
            state: { $toLower: '$stateRaw' }
          },
          country: { $first: '$countryRaw' },
          state: { $first: '$stateRaw' },
          cities: { $addToSet: '$cityRaw' }
        }
      },
      { $sort: { country: 1, state: 1 } }
    ];

    const aggregated = await Mandir.aggregate(pipeline);
    const allCityMap = new Map();
    const stateMap = new Map();
    const countryMap = new Map();

    for (const row of aggregated) {
      const countryName = (row.country || 'India').trim();
      const countryKey = countryName.toLowerCase();
      if (!countryMap.has(countryKey)) {
        countryMap.set(countryKey, {
          country: countryName,
          stateMap: new Map(),
          cityMap: new Map()
        });
      }
      const countryEntry = countryMap.get(countryKey);

      const cityNames = [];
      for (const rawCity of row.cities || []) {
        const trimmed = (rawCity || '').trim();
        if (!trimmed) continue;
        const cityKey = trimmed.toLowerCase();
        cityNames.push({ key: cityKey, label: trimmed });
        if (!allCityMap.has(cityKey)) allCityMap.set(cityKey, trimmed);
        if (!countryEntry.cityMap.has(cityKey)) countryEntry.cityMap.set(cityKey, trimmed);
      }

      if (row.state) {
        const stateKey = row.state.toLowerCase();
        if (!stateMap.has(stateKey)) {
          stateMap.set(stateKey, { state: row.state, cityMap: new Map() });
        }
        if (!countryEntry.stateMap.has(stateKey)) {
          countryEntry.stateMap.set(stateKey, { state: row.state, cityMap: new Map() });
        }

        const globalStateCities = stateMap.get(stateKey).cityMap;
        const countryStateCities = countryEntry.stateMap.get(stateKey).cityMap;
        for (const c of cityNames) {
          if (!globalStateCities.has(c.key)) globalStateCities.set(c.key, c.label);
          if (!countryStateCities.has(c.key)) countryStateCities.set(c.key, c.label);
        }
      }
    }

    const sortCityValues = (map) => Array.from(map.values()).sort((a, b) => a.localeCompare(b));

    const countries = Array.from(countryMap.values())
      .map((entry) => ({
        country: entry.country,
        states: Array.from(entry.stateMap.values())
          .map((s) => ({ state: s.state, cities: sortCityValues(s.cityMap) }))
          .sort((a, b) => a.state.localeCompare(b.state)),
        allCities: sortCityValues(entry.cityMap)
      }))
      .sort((a, b) => a.country.localeCompare(b.country));

    const states = Array.from(stateMap.values())
      .map((s) => ({ state: s.state, cities: sortCityValues(s.cityMap) }))
      .sort((a, b) => a.state.localeCompare(b.state));

    const allCities = sortCityValues(allCityMap);

    res.status(200).json({ countries, states, allCities });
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
      country, address, city, state, pincode, 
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
        'location.address': address,
        'location.city': city,
        'location.state': state,
        'location.pincode': pincode,
        ...(country !== undefined ? { 'location.country': (country || 'India').trim() } : {}),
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
