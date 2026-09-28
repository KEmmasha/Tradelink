const { body } = require("express-validator");

const createEnquiryValidator = [
  body("tradespersonId")
    .notEmpty()
    .withMessage("Tradesperson ID is required")
    .isMongoId()
    .withMessage("Invalid tradesperson ID"),

  body("serviceId")
    .optional()
    .isMongoId()
    .withMessage("Invalid service ID"),

  body("message")
    .trim()
    .notEmpty()
    .withMessage("Message is required")
    .isLength({ max: 2000 })
    .withMessage("Message cannot exceed 2000 characters"),

  body("preferredDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid preferred date"),
];

const quoteValidator = [
  body("quoteAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Quote amount must be a positive number"),

  body("quoteMessage")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Quote message cannot exceed 2000 characters"),
];

module.exports = {
  createEnquiryValidator,
  quoteValidator,
};