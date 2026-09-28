const TradespersonProfile = require("../models/TradespersonProfile");
const Category = require("../models/Category");
const mongoose = require("mongoose");
const {
  uploadDocument,
  uploadProfilePhoto: uploadProfilePhotoToCloudinary,
} = require("./uploadService");
const User = require("../models/User");

const createProfile = async (data) => {
  const existingProfile = await TradespersonProfile.findOne({
    userId: data.userId,
  });

  if (existingProfile) {
    const error = new Error("Profile already exists");
    error.statusCode = 400;
    throw error;
  }

  const profile = await TradespersonProfile.create(data);

  return profile;
};

const getProfile = async (userId) => {
  const profile = await TradespersonProfile.findOne({
    userId,
  })
    .populate("categories")
    .populate("userId", "fullName email avatarUrl");

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  return profile;
};

const updateProfile = async (userId, data) => {
  const profile = await TradespersonProfile.findOneAndUpdate(
    { userId },
    {
      $set: {
        businessName: data.businessName,
        bio: data.bio,
        yearsExperience: data.yearsExperience,
        serviceAreaRadiusKm: data.serviceAreaRadiusKm,
        address: data.address,
        availability: data.availability,
        availabbilitytime:data.availabbilitytime,
        
        categories: data.categories,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  if (data.fullName) {
    await User.findByIdAndUpdate(userId, {
      fullName: data.fullName,
    });
  }

  const updatedProfile = await TradespersonProfile.findById(profile._id)
    .populate("categories")
    .populate("userId", "fullName email avatarUrl");

  return updatedProfile;
};

const uploadProfilePhoto = async (file) => {
  if (!file) {
    const error = new Error("Profile photo is required");
    error.statusCode = 400;
    throw error;
  }

  return await uploadProfilePhotoToCloudinary(file);
};

const submitVerification = async (userId, data, files) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  if (profile.verification.status === "pending") {
    const error = new Error("Verification is already pending");
    error.statusCode = 400;
    throw error;
  }

  if (!files || files.length === 0) {
    const error = new Error("At least one verification document is required");
    error.statusCode = 400;
    throw error;
  }

  
  const types = Array.isArray(data.types)
    ? data.types
    : data.types
    ? [data.types]
    : [];

  const uploadedDocuments = await Promise.all(
    files.map(async (file, index) => {
      const uploaded = await uploadDocument(file);
      return {
        type: types[index] || "document",
        url: uploaded.url,
      };
    })
  );

  
  profile.verification.documents = uploadedDocuments;
  profile.verification.status = "pending";
  profile.verification.reviewedBy = undefined;
  profile.verification.reviewedAt = undefined;
  profile.verification.rejectionReason = undefined;
  

  await profile.save();

  return profile;
};

const searchTradespeople = async (query) => {
  const { search, category, location } = query;

  const filter = {
    "verification.status": "verified",
  };

  if (search) {
    // Escape regex metacharacters before building $regex
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    
    const matchingCategories = await Category.find({
      name: { $regex: escaped, $options: "i" },
      isActive: true
    });
    const categoryIds = matchingCategories.map(cat => cat._id);

    filter.$or = [
      { businessName: { $regex: escaped, $options: "i" } },
      { bio: { $regex: escaped, $options: "i" } }
    ];

    if (categoryIds.length > 0) {
      filter.$or.push({ categories: { $in: categoryIds } });
    }
  }

  if (location) {
    // Split location input by spaces or commas to get individual terms
    const locationTerms = location.split(/[\s,]+/).filter(Boolean);
    
    if (locationTerms.length > 0) {
      const addressConditions = locationTerms.map(term => {
        const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return { address: { $regex: escapedTerm, $options: "i" } };
      });

      // Ensure $and array exists in the filter
      if (!filter.$and) {
        filter.$and = [];
      }
      
      // Add all address conditions to $and, meaning ALL terms must match the address
      filter.$and.push(...addressConditions);
    }
  }

  if (category) {
    const categoryDoc = await Category.findOne({
      name: category,
      isActive: true,
    });

    if (!categoryDoc) {
      return [];
    }

    filter.categories = categoryDoc._id;
  }

  const profiles = await TradespersonProfile.find(filter)
    .populate("userId", "fullName avatarUrl phone")
    .populate("categories", "name")
    .sort({ ratingAverage: -1 });

  return profiles;
};

const addPortfolioItem = async (userId, data, file) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  if (!file) {
    const error = new Error("Portfolio image is required");
    error.statusCode = 400;
    throw error;
  }

  const uploaded = await uploadProfilePhotoToCloudinary(file);

  profile.portfolio.push({
    url: uploaded.url,
    caption: data.caption,
  });

  await profile.save();

  return profile.portfolio[profile.portfolio.length - 1];
};

const getPortfolio = async (userId) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  return profile.portfolio;
};

const updatePortfolioItem = async (userId, portfolioId, data) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const item = profile.portfolio.id(portfolioId);

  if (!item) {
    const error = new Error("Portfolio item not found");
    error.statusCode = 404;
    throw error;
  }

  if (data.url !== undefined) {
    item.url = data.url;
  }

  if (data.caption !== undefined) {
    item.caption = data.caption;
  }

  await profile.save();

  return item;
};

const deletePortfolioItem = async (userId, portfolioId) => {
  const profile = await TradespersonProfile.findOne({ userId });

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const item = profile.portfolio.id(portfolioId);

  if (!item) {
    const error = new Error("Portfolio item not found");
    error.statusCode = 404;
    throw error;
  }

  item.deleteOne();

  await profile.save();

  return true;
};

const addFavorite = async (userId, tradespersonId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (user.favorites.some(id => id.toString() === tradespersonId.toString())) {
    const error = new Error("Tradesperson is already saved");
    error.statusCode = 409;
    throw error;
  }

  user.favorites.push(tradespersonId);
  await user.save();

  return user.favorites;
};

const removeFavorite = async (userId, tradespersonId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  user.favorites = user.favorites.filter(
    (id) => id.toString() !== tradespersonId.toString()
  );

  await user.save();

  return user.favorites;
};

const getFavorites = async (userId) => {
  const user = await User.findById(userId).populate({
    path: "favorites",
    populate: {
      path: "userId",
      select: "fullName avatarUrl",
    },
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user.favorites;
};

const getProfileById = async (tradespersonId) => {
  if (!mongoose.Types.ObjectId.isValid(tradespersonId)) {
    const error = new Error("Invalid tradesperson ID");
    error.statusCode = 400;
    throw error;
  }

  const profile = await TradespersonProfile.findById(tradespersonId)
    .populate("categories")
    .populate("userId", "fullName avatarUrl");

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  return profile;
};

module.exports = {
  createProfile,
  getProfile,
  updateProfile,
  uploadProfilePhoto,
  submitVerification,
  searchTradespeople,
  addPortfolioItem,
  getPortfolio,
  updatePortfolioItem,
  deletePortfolioItem,
  addFavorite,
  removeFavorite,
  getFavorites,
  getProfileById
};
