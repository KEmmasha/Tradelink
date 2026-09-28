const express = require("express");

const protect = require("../middleware/auth");
const authorize = require("../middleware/rbac");

const {
  create,
  getReceived,
  quote,
  getMine,
  accept,
  complete,
  cancelCustomerEnquiry,
  getById,
  decline,
  deleteCustomerEnquiry,
} = require("../controllers/enquiryController");

const validate = require("../middleware/validate");

const {
  createEnquiryValidator,
  quoteValidator,
} = require("../validators/enquiryValidator");


const router = express.Router();





// CUSTOMER ENQUIRIES
router.get(
  "/my-enquiries",
  protect,
  authorize("customer"),
  getMine
);

// TRADESPERSON RECEIVED ENQUIRIES
router.get(
  "/received",
  protect,
  authorize("tradesperson"),
  getReceived
);

// GET SINGLE ENQUIRY
router.get(
  "/:id",
  protect,
  authorize("customer"),
  getById
);




// CREATE ENQUIRY
router.post(
  "/",
  protect,
  authorize("customer"),
  createEnquiryValidator,
  validate,
  create
);
// SEND QUOTE
router.patch(
  "/:id/quote",
  protect,
  authorize("tradesperson"),
  quoteValidator,
  validate,
  quote
);


// ACCEPT QUOTE
router.patch(
  "/:id/accept",
  protect,
  authorize("customer"),
  accept
);


// COMPLETE ENQUIRY
router.patch(
  "/:id/complete",
  protect,
  authorize("tradesperson"),
  complete
);


// CANCEL ENQUIRY
router.patch(
  "/:id/cancel",
  protect,
  authorize("customer"),
  cancelCustomerEnquiry
);

router.patch(
  "/:id/decline",
  protect,
  authorize("tradesperson"),
  decline
);

// DELETE ENQUIRY (customer only, pending or cancelled)
router.delete(
  "/:id",
  protect,
  authorize("customer"),
  deleteCustomerEnquiry
);

module.exports = router;