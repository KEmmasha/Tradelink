const TradespersonProfile = require("../models/TradespersonProfile");
const Review = require("../models/Review");
const User = require("../models/User");
const Enquiry = require("../models/Enquiry");

const getPendingVerifications = async () => {
  const profiles = await TradespersonProfile.find({
    "verification.status": "pending",
  })
    .populate("userId", "fullName email phone")
    .populate("categories", "name")
    .sort({ createdAt: -1 });

  return profiles;
};

const approveVerification = async (adminId, profileId) => {
  const profile = await TradespersonProfile.findById(profileId);

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  if (profile.verification.status !== "pending") {
    const error = new Error(
      "Only pending verifications can be approved"
    );
    error.statusCode = 400;
    throw error;
  }

  profile.verification.status = "verified";
  profile.verification.reviewedBy = adminId;
  profile.verification.reviewedAt = new Date();
  profile.verification.rejectionReason = undefined;

  await profile.save();

  return profile;
};

const rejectVerification = async (adminId, profileId, reason) => {
  const profile = await TradespersonProfile.findById(profileId);

  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  if (profile.verification.status !== "pending") {
    const error = new Error(
      "Only pending verifications can be rejected"
    );
    error.statusCode = 400;
    throw error;
  }

  if (!reason || !reason.trim()) {
    const error = new Error("Rejection reason is required");
    error.statusCode = 400;
    throw error;
  }

  profile.verification.status = "rejected";
  profile.verification.rejectionReason = reason.trim();
  profile.verification.reviewedBy = adminId;
  profile.verification.reviewedAt = new Date();

  await profile.save();

  return profile;
};

const recalculateRating = async (tradespersonId) => {
  const reviews = await Review.find({
    tradespersonId,
    status: "published",
  });

  const ratingCount = reviews.length;

  const ratingAverage = ratingCount
    ? reviews.reduce((total, review) => total + review.rating, 0) /
      ratingCount
    : 0;

  await TradespersonProfile.findByIdAndUpdate(
    tradespersonId,
    {
      ratingAverage,
      ratingCount,
    }
  );
};

const getFlaggedReviews = async () => {
  const reviews = await Review.find({
    status: "flagged",
  })
    .populate("customerId", "fullName email avatarUrl")
    .populate("tradespersonId", "businessName")
    .populate("enquiryId", "message createdAt")
    .sort({ createdAt: -1 });

  return reviews;
};

const removeReview = async (reviewId) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }

  review.status = "removed";

  await review.save();

  await recalculateRating(review.tradespersonId);

  return review;
};

const restoreReview = async (reviewId) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    const error = new Error("Review not found");
    error.statusCode = 404;
    throw error;
  }

  if (review.status !== "removed") {
    const error = new Error(
      "Only removed reviews can be restored"
    );
    error.statusCode = 400;
    throw error;
  }

  review.status = "published";
  review.flagReason = undefined;

  await review.save();

  await recalculateRating(review.tradespersonId);

  return review;
};

const getUsers = async () => {
  const users = await User.find()
    .select("-passwordHash")
    .sort({ createdAt: -1 });

  return users;
};

const deactivateUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (user.role === "admin") {
    const error = new Error("Admin accounts cannot be deactivated");
    error.statusCode = 400;
    throw error;
  }

  user.active = false;

  await user.save();

  return user;
};

const activateUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  user.active = true;

  await user.save();

  return user;
};

const getAnalytics = async () => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    activeUsers,
    totalTradespeople,
    verifiedTradespeople,
    totalEnquiries,
    enquiriesThisMonth,
    totalReviews,
    topCategory,
  ] = await Promise.all([
    User.countDocuments(),

    User.countDocuments({
      active: true,
    }),

    User.countDocuments({
      role: "tradesperson",
    }),

    TradespersonProfile.countDocuments({
      "verification.status": "verified",
    }),

    Enquiry.countDocuments(),

    Enquiry.countDocuments({
      createdAt: {
        $gte: startOfMonth,
      },
    }),

    Review.countDocuments(),

    TradespersonProfile.aggregate([
      {
        $match: {
          "verification.status": "verified",
        },
      },
      {
        $unwind: "$categories",
      },
      {
        $group: {
          _id: "$categories",
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
      {
        $limit: 1,
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: "$category",
      },
      {
        $project: {
          _id: 0,
          name: "$category.name",
          count: 1,
        },
      },
    ]),
  ]);

  return {
    totalUsers,
    activeUsers,
    totalTradespeople,
    verifiedTradespeople,
    totalEnquiries,
    enquiriesThisMonth,
    totalReviews,
    topCategory: topCategory[0] || null,
  };
};

module.exports = {
  getPendingVerifications,
  approveVerification,
  rejectVerification,
  getFlaggedReviews,
  removeReview,
  restoreReview,
  getUsers,
  deactivateUser,
  activateUser,
  getAnalytics,
};