const express = require("express");

const protect = require("../middleware/auth");
const authorize = require("../middleware/rbac");

const {
  create,
  getForTradesperson,
  fetchMyReviews,
  fetchPendingReviews,
  respondToReview,
} = require("../controllers/reviewController");

const validate = require("../middleware/validate");
const {
  createReviewValidator,
} = require("../validators/reviewValidator");
const router = express.Router();

router.post(
  "/",
  protect,
  authorize("customer"),
  createReviewValidator,
  validate,
  create
);
router.get(
  "/tradesperson/:tradespersonId",
  getForTradesperson
);

router.patch(
  "/:id/respond",
  protect,
  authorize("tradesperson"),
  respondToReview
);

router.get(
  "/my-reviews",
  protect,
  authorize("customer"),
  fetchMyReviews
);

router.get(
  "/pending",
  protect,
  authorize("customer"),
  fetchPendingReviews
);

module.exports = router;