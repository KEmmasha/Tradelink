const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["customer", "tradesperson", "admin"],
      default: "customer",
    },

    phone: {
      type: String,
      trim: true,
    },

    avatarUrl: {
      type: String,
    },

    favorites: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "TradespersonProfile",
  },
],
    emailVerified: {
      type: Boolean,
      default: false,
    },

    active: {
      type: Boolean,
      default: true,
    },

    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
  },
  {
    timestamps: true,
  }

  
);

module.exports = mongoose.model("User", userSchema);