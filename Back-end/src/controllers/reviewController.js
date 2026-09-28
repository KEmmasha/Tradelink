const {
  createReview,
  getTradespersonReviews,
  getMyReviews,
  getPendingReviews,
} = require("../services/reviewService");

const create = async (req, res) => {
  try {
    const review = await createReview(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      data: review,
      message: "Review created successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const getForTradesperson = async (req, res) => {
  try {
    const reviews = await getTradespersonReviews(
      req.params.tradespersonId
    );

    res.status(200).json({
      success: true,
      data: reviews,
      message: "Tradesperson reviews retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const fetchMyReviews = async (req, res, next) => {
  try {
    const reviews = await getMyReviews(req.user.id);

    res.status(200).json({
      success: true,
      data: reviews,
      message: "Your reviews retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
};

const fetchPendingReviews = async (req, res, next) => {
  try {
    const reviews = await getPendingReviews(req.user.id);

    res.status(200).json({
      success: true,
      data: reviews,
      message: "Pending reviews retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
};

const respondToReview = async (req, res, next) => {
  try {
    const review = await require("../services/reviewService").addResponse(
      req.user.id,
      req.params.id,
      req.body.response
    );

    res.status(200).json({
      success: true,
      data: review,
      message: "Responded to review successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getForTradesperson,
  fetchMyReviews,
  fetchPendingReviews,
  respondToReview,
};