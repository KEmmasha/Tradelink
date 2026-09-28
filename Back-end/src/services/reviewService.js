const Review = require("../models/Review");
const Enquiry = require("../models/Enquiry");
const TradespersonProfile = require("../models/TradespersonProfile");

const createReview = async (userId, data) => {
  const enquiry = await Enquiry.findOne({
    _id: data.enquiryId,
    customerId: userId,
    status: "completed",
  });

  if (!enquiry) {
    const error = new Error(
      "A review can only be created for a completed enquiry"
    );
    error.statusCode = 400;
    throw error;
  }

  const existingReview = await Review.findOne({
    enquiryId: enquiry._id,
  });

  if (existingReview) {
    const error = new Error("A review already exists for this enquiry");
    error.statusCode = 409;
    throw error;
  }

  const review = await Review.create({
    customerId: userId,
    tradespersonId: enquiry.tradespersonId,
    enquiryId: enquiry._id,
    rating: data.rating,
    comment: data.comment,
  });

  const reviews = await Review.find({
    tradespersonId: enquiry.tradespersonId,
    status: "published",
  });

  const ratingTotal = reviews.reduce(
    (total, item) => total + item.rating,
    0
  );

  const ratingAverage = ratingTotal / reviews.length;

  await TradespersonProfile.findByIdAndUpdate(
    enquiry.tradespersonId,
    {
      ratingAverage,
      ratingCount: reviews.length,
    }
  );

  return review;
};


const getTradespersonReviews = async (tradespersonId) => {
  const reviews = await Review.find({
    tradespersonId,
    status: "published",
  })
    .populate("customerId", "fullName avatarUrl")
    .sort({ createdAt: -1 });

  return reviews;
};

const getMyReviews = async (customerId) => {
  return await Review.find({ customerId })
    .populate({
      path: "tradespersonId",
      populate: {
        path: "userId",
        select: "fullName avatarUrl",
      },
    })
    .populate("enquiryId", "message createdAt")
    .sort({ createdAt: -1 });
};

const getPendingReviews = async (customerId) => {
  const Enquiry = require("../models/Enquiry");

  const completedEnquiries = await Enquiry.find({
    customerId,
    status: "completed",
  })
    .populate({
      path: "tradespersonId",
      populate: {
        path: "userId",
        select: "fullName avatarUrl",
      },
    })
    .sort({ updatedAt: -1 });

  const existingReviews = await Review.find({
    customerId,
  }).select("enquiryId");

  const reviewedEnquiryIds = new Set(
    existingReviews.map((review) => review.enquiryId?.toString())
  );

  return completedEnquiries.filter(
    (enquiry) => !reviewedEnquiryIds.has(enquiry._id.toString())
  );
};

const addResponse = async (userId, reviewId, responseText) => {
  const profile = await TradespersonProfile.findOne({ userId });
  if (!profile) {
    const error = new Error("Tradesperson profile not found");
    error.statusCode = 404;
    throw error;
  }

  const review = await Review.findOne({ _id: reviewId, tradespersonId: profile._id });
  if (!review) {
    const error = new Error("Review not found or you are not authorized to respond to it");
    error.statusCode = 404;
    throw error;
  }

  if (!responseText || responseText.trim().length === 0) {
    const error = new Error("Response text is required");
    error.statusCode = 400;
    throw error;
  }

  review.response = responseText.trim();
  review.respondedAt = new Date();
  await review.save();

  return review;
};

module.exports = {
  createReview,
  getTradespersonReviews,
  getMyReviews,
  getPendingReviews,
  addResponse,
};