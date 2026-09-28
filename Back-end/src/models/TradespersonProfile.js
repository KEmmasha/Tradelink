const mongoose = require("mongoose");

const tradespersonProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],

    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    yearsExperience: {
      type: Number,
      min: 0,
    },

    serviceAreaRadiusKm: {
      type: Number,
      min: 0,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: {
        type: [Number],
      },
    },

    address: {
      type: String,
      trim: true,
    },

    portfolio: [
      {
        url: {
          type: String,
          required: true,
        },
        caption: {
          type: String,
          trim: true,
        },
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    verification: {
      status: {
        type: String,
        enum: ["unsubmitted", "pending", "verified", "rejected"],
        default: "unsubmitted",
      },

      documents: [
        {
          type: {
            type: String,
            required: true,
          },
          url: {
            type: String,
            required: true,
          },
        },
      ],

      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      reviewedAt: {
        type: Date,
      },

      rejectionReason: {
        type: String,
        trim: true,
      },
    },

    
    availability: [
      {
        day: {
          type: String,
          enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          required: true,
        },
        isAvailable: {
          type: Boolean,
          default: false,
        },
        startTime: {
          type: String, 
          trim: true,
          match: [/^([01]\d|2[0-3]):[0-5]\d$/, "startTime must be in HH:mm 24-hour format"],
        },
        endTime: {
          type: String,
          trim: true,
          match: [/^([01]\d|2[0-3]):[0-5]\d$/, "endTime must be in HH:mm 24-hour format"],
        },
      },
    ],

    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

tradespersonProfileSchema.index({
  location: "2dsphere",
});

tradespersonProfileSchema.index({
  categories: 1,
  "verification.status": 1,
});

tradespersonProfileSchema.index({
  businessName: "text",
  bio: "text",
});

module.exports = mongoose.model(
  "TradespersonProfile",
  tradespersonProfileSchema
);