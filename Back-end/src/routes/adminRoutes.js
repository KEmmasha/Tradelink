const express = require("express");

const protect = require("../middleware/auth");
const authorize = require("../middleware/rbac");

const {
  getPending,
  approve,
  reject,
  getFlagged,
  remove,
  restore,
  users,
  deactivate,
  activate,
  analytics,
} = require("../controllers/adminController");

const router = express.Router();

router.get(
  "/verifications",
  protect,
  authorize("admin"),
  getPending
);

router.patch(
  "/verifications/:id/approve",
  protect,
  authorize("admin"),
  approve
);

router.patch(
  "/verifications/:id/reject",
  protect,
  authorize("admin"),
  reject
);

router.get(
  "/reviews/flagged",
  protect,
  authorize("admin"),
  getFlagged
);

router.patch(
  "/reviews/:id/remove",
  protect,
  authorize("admin"),
  remove
);

router.patch(
  "/reviews/:id/restore",
  protect,
  authorize("admin"),
  restore
);

router.get(
  "/users",
  protect,
  authorize("admin"),
  users
);

router.patch(
  "/users/:id/deactivate",
  protect,
  authorize("admin"),
  deactivate
);

router.patch(
  "/users/:id/activate",
  protect,
  authorize("admin"),
  activate
);

router.get(
  "/analytics",
  protect,
  authorize("admin"),
  analytics
);

module.exports = router;