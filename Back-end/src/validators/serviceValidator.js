const { body } = require("express-validator");

const createServiceValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Service title is required")
    .isLength({ max: 150 })
    .withMessage("Service title cannot exceed 150 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description cannot exceed 1000 characters"),

  body("priceType")
    .notEmpty()
    .withMessage("Price type is required")
    .isIn(["fixed", "hourly", "quote_on_request"])
    .withMessage("Invalid price type"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
];

const updateServiceValidator = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Service title cannot be empty")
    .isLength({ max: 150 })
    .withMessage("Service title cannot exceed 150 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description cannot exceed 1000 characters"),

  body("priceType")
    .optional()
    .isIn(["fixed", "hourly", "quote_on_request"])
    .withMessage("Invalid price type"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be true or false"),
];

module.exports = {
  createServiceValidator,
  updateServiceValidator,
};