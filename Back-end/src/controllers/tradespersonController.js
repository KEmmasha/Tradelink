const {
  createProfile,
  getProfile,
  updateProfile,
  submitVerification,
  searchTradespeople,
  addPortfolioItem,
  getPortfolio,
  updatePortfolioItem,
  deletePortfolioItem,
  addFavorite,
  removeFavorite,
  getFavorites,
  uploadProfilePhoto,
  getProfileById
} = require("../services/tradespersonService");

const User = require("../models/User");
const createTradespersonProfile = async (req, res) => {
  try {

    const profile = await createProfile({
      ...req.body,
      userId: req.user.id,
    });


    res.status(201).json({
      success: true,
      data: profile,
      message: "Tradesperson profile created successfully",
    });


  } catch (error) {

    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });

  }
};


const getTradespersonProfile = async (req, res) => {
  try {
    const profile = await getProfile(req.user.id);

    res.status(200).json({
      success: true,
      data: profile,
      message: "Tradesperson profile retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};


const updateTradespersonProfile = async (req, res) => {
  try {
    const profile = await updateProfile(
      req.user.id,
      req.body
);

    res.status(200).json({
      success: true,
      data: profile,
      message: "Tradesperson profile updated successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const submitVerificationDocuments = async (req, res) => {
  try {
   
    const profile = await submitVerification(
      req.user.id,
      req.body,
      req.files
    );

    res.status(200).json({
      success: true,
      data: profile,
      message: "Verification submitted successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const search = async (req, res) => {
  try {
    const profiles = await searchTradespeople(req.query);

    res.status(200).json({
      success: true,
      data: profiles,
      message: "Tradespeople retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};


const addPortfolio = async (req, res) => {
  console.log("FILE:", req.file);
  console.log("BODY:", req.body);

  try {
    const item = await addPortfolioItem(
      req.user.id,
      req.body,
      req.file
    );

    res.status(201).json({
      success: true,
      data: item,
      message: "Portfolio item added successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const getMyPortfolio = async (req, res) => {
  try {
    const portfolio = await getPortfolio(req.user.id);

    res.status(200).json({
      success: true,
      data: portfolio,
      message: "Portfolio retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const updatePortfolio = async (req, res) => {
  try {
    const item = await updatePortfolioItem(
      req.user.id,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data: item,
      message: "Portfolio item updated successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const removePortfolio = async (req, res) => {
  try {
    await deletePortfolioItem(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: null,
      message: "Portfolio item deleted successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const saveFavorite = async (req, res, next) => {
  try {
    const favorites = await addFavorite(req.user.id, req.params.id);

    res.status(200).json({
      success: true,
      data: {
        favorites,
      },
      message: "Tradesperson saved successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteFavorite = async (req, res, next) => {
  try {
    const favorites = await removeFavorite(req.user.id, req.params.id);

    res.status(200).json({
      success: true,
      data: {
        favorites,
      },
      message: "Tradesperson removed from saved professionals",
    });
  } catch (error) {
    next(error);
  }
};

const fetchFavorites = async (req, res, next) => {
  try {
    const favorites = await getFavorites(req.user.id);

    res.status(200).json({
      success: true,
      data: favorites,
      message: "Saved professionals retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
};

const uploadMyProfilePhoto = async (req, res, next) => {
  try {
    console.log("PHOTO UPLOAD STARTED");
    console.log("FILE:", req.file?.originalname);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "Profile photo is required",
      });
    }

    console.log("UPLOADING TO CLOUDINARY...");

    const uploaded = await uploadProfilePhoto(req.file);

    console.log("CLOUDINARY UPLOAD COMPLETE:", uploaded.url);

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatarUrl: uploaded.url },
      { new: true, runValidators: true }
    ).select("fullName email avatarUrl role");

    console.log("USER UPDATED:", user?._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
      message: "Profile photo uploaded successfully",
    });
  } catch (error) {
    console.error("PHOTO UPLOAD ERROR:", error);
    next(error);
  }
};
const getPublicProfile = async (req, res) => {
  try {
    const profile = await getProfileById(req.params.id);
    res.status(200).json({
      success: true,
      data: profile,
      message: "Tradesperson profile retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

module.exports = {
  createTradespersonProfile,
  getTradespersonProfile,
  updateTradespersonProfile,
  uploadMyProfilePhoto,
  submitVerificationDocuments,
  search,
  addPortfolio,
  getMyPortfolio,
  updatePortfolio,
  removePortfolio,
  saveFavorite,
  deleteFavorite,
  fetchFavorites,
  getPublicProfile
};
