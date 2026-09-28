const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    tradespersonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TradespersonProfile",
      required: true,
    },

    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["published", "flagged", "removed"],
      default: "published",
    },

    flagReason: {
      type: String,
      trim: true,
    },

    adminResponse: {
      type: String,
      trim: true,
    },

    response: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Review", reviewSchema);