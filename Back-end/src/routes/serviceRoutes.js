const express = require("express");

const protect = require("../middleware/auth");
const authorize = require("../middleware/rbac");

const {
  create,
  getMine,
  update,
  remove,
  getForTradesperson,
} = require("../controllers/serviceController");

const validate = require("../middleware/validate");

const {
  createServiceValidator,
  updateServiceValidator,
} = require("../validators/serviceValidator");

const router = express.Router();

router.post(
  "/",
  protect,
  authorize("tradesperson"),
  createServiceValidator,
  validate,
  create,
);

router.get("/my-services", protect, authorize("tradesperson"), getMine);

router.put(
  "/:id",
  protect,
  authorize("tradesperson"),
  updateServiceValidator,
  validate,
  update,
);

router.delete("/:id", protect, authorize("tradesperson"), remove);

router.get("/tradesperson/:id", getForTradesperson);

module.exports = router;
