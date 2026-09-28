const express = require("express");

const protect = require("../middleware/auth");
const authorize = require("../middleware/rbac");

const {
  getAll,
  create,
  update,
  remove,
} = require("../controllers/categoryController");


const validate = require("../middleware/validate");

const {
  createCategoryValidator,
  updateCategoryValidator,
} = require("../validators/categoryValidator");

const router = express.Router();

router.get("/", getAll);

router.post(
  "/",
  protect,
  authorize("admin"),
  createCategoryValidator,
  validate,
  create
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateCategoryValidator,
  validate,
  update
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  remove
);


module.exports = router;