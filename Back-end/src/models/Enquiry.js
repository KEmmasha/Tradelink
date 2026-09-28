const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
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

    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    preferredDate: {
      type: Date,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "quoted",
        "accepted",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },

    quoteAmount: {
      type: Number,
      min: 0,
    },

    quoteMessage: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Enquiry", enquirySchema);