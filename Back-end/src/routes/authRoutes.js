const express = require("express");
const { registerValidator, loginValidator } = require("../validators/authValidator");

const validate = require("../middleware/validate");
const { register, login, me, } = require("../controllers/authController");
const protect = require("../middleware/auth");

const router = express.Router();

router.post("/register", registerValidator, validate, register);
router.post("/login", loginValidator, validate, login);
router.get("/me", protect, me);

module.exports = router;