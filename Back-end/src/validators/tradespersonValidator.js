const { body } = require("express-validator");

const createProfileValidator = [
  body("businessName")
    .trim()
    .notEmpty()
    .withMessage("Business name is required")
    .isLength({ min: 2, max: 150 })
    .withMessage("Business name must be between 2 and 150 characters"),

  body("bio")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Bio cannot exceed 1000 characters"),

  body("yearsExperience")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Years of experience must be 0 or greater"),

  body("serviceAreaRadiusKm")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Service area radius must be 0 or greater"),

  body("address")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Address cannot exceed 300 characters"),

    
  body("availability")
    .optional()
    .isArray()
    .withMessage("Availability must be an array"),

  body("availability.*.day")
    .optional()
    .isIn(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])
    .withMessage("Invalid day"),

  body("availability.*.isAvailable")
    .optional()
    .isBoolean()
    .withMessage("isAvailable must be true or false"),

  body("availability.*.startTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("startTime must be in HH:mm 24-hour format"),

  body("availability.*.endTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("endTime must be in HH:mm 24-hour format"),




  body("categories")
    .optional()
    .isArray()
    .withMessage("Categories must be an array of category IDs"),

  body("categories.*")
    .optional()
    .isMongoId()
    .withMessage("Each category must be a valid category ID"),
];

const updateProfileValidator = [
  body("businessName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Business name cannot be empty")
    .isLength({ min: 2, max: 150 })
    .withMessage("Business name must be between 2 and 150 characters"),

  body("bio")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Bio cannot exceed 1000 characters"),

  body("yearsExperience")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Years of experience must be 0 or greater"),

  body("serviceAreaRadiusKm")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Service area radius must be 0 or greater"),

  body("address")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Address cannot exceed 300 characters"),

    
  body("availability")
    .optional()
    .isArray()
    .withMessage("Availability must be an array"),

  body("availability.*.day")
    .optional()
    .isIn(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])
    .withMessage("Invalid day"),

  body("availability.*.isAvailable")
    .optional()
    .isBoolean()
    .withMessage("isAvailable must be true or false"),

  body("availability.*.startTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("startTime must be in HH:mm 24-hour format"),

  body("availability.*.endTime")
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("endTime must be in HH:mm 24-hour format"),


  body("categories")
    .optional()
    .isArray()
    .withMessage("Categories must be an array of category IDs"),

  body("categories.*")
    .optional()
    .isMongoId()
    .withMessage("Each category must be a valid category ID"),
];

module.exports = {
  createProfileValidator,
  updateProfileValidator,
};

