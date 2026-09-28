const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    tradespersonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TradespersonProfile",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    priceType: {
      type: String,
      enum: ["fixed", "hourly", "quote_on_request"],
      required: true,
    },

    price: {
      type: Number,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Service", serviceSchema);