const {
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
} = require("../services/adminService");


const getPending = async (req, res) => {
  try {
    const profiles = await getPendingVerifications();

    res.status(200).json({
      success: true,
      data: profiles,
      message: "Pending verifications retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const approve = async (req, res) => {
  try {
    const profile = await approveVerification(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: profile,
      message: "Verification approved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const reject = async (req, res) => {
  try {
    const profile = await rejectVerification(
      req.user.id,
      req.params.id,
      req.body.reason
    );

    res.status(200).json({
      success: true,
      data: profile,
      message: "Verification rejected successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const getFlagged = async (req, res) => {
  try {
    const reviews = await getFlaggedReviews();

    res.status(200).json({
      success: true,
      data: reviews,
      message: "Flagged reviews retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const remove = async (req, res) => {
  try {
    const review = await removeReview(req.params.id);

    res.status(200).json({
      success: true,
      data: review,
      message: "Review removed successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const restore = async (req, res) => {
  try {
    const review = await restoreReview(req.params.id);

    res.status(200).json({
      success: true,
      data: review,
      message: "Review restored successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const users = async (req, res) => {
  try {
    const result = await getUsers();

    res.status(200).json({
      success: true,
      data: result,
      message: "Users retrieved successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const deactivate = async (req, res) => {
  try {
    const user = await deactivateUser(req.params.id);

    res.status(200).json({
      success: true,
      data: user,
      message: "User deactivated successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const activate = async (req, res) => {
  try {
    const user = await activateUser(req.params.id);

    res.status(200).json({
      success: true,
      data: user,
      message: "User activated successfully",
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      data: null,
      message: error.message,
    });
  }
};

const analytics = async (req, res) => {
  try {
    const data = await getAnalytics();

    res.status(200).json({
      success: true,
      data,
      message: "Admin analytics retrieved successfully",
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
  getPending,
  approve,
  reject,
  getFlagged,
  remove,
  restore,
  users,
  deactivate,
  activate,
  analytics,
};