const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");
const authorize = require("../middleware/rbac");

const {
  fetchMyNotifications,
  readNotification,
  readAllNotifications,
} = require("../controllers/notificationController");

router.get(
  "/",
  protect,
  authorize("customer", "tradesperson", "admin"),
  fetchMyNotifications
);

router.patch(
  "/read-all",
  protect,
  authorize("customer", "tradesperson", "admin"),
  readAllNotifications
);

router.patch(
  "/:id/read",
  protect,
  authorize("customer", "tradesperson", "admin"),
  readNotification
);

module.exports = router;