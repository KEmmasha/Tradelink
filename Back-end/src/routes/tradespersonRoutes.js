const express = require("express");

const protect = require("../middleware/auth");
const authorize = require("../middleware/rbac");

const {
  createTradespersonProfile,
  getTradespersonProfile,
  updateTradespersonProfile,
  uploadMyProfilePhoto,
  submitVerificationDocuments,
  search,
  addPortfolio,
  getMyPortfolio,
  updatePortfolio,
  removePortfolio,
  saveFavorite,
  deleteFavorite,
  fetchFavorites,
  getPublicProfile,
} = require("../controllers/tradespersonController");

const upload = require("../middleware/upload");
const validate = require("../middleware/validate");

const {
  createProfileValidator,
  updateProfileValidator,
} = require("../validators/tradespersonValidator");

const router = express.Router();

router.get("/", search);

router.post(
  "/profile",
  protect,
  authorize("tradesperson"),
  createProfileValidator,
  validate,
  createTradespersonProfile
);

router.get(
  "/profile",
  protect,
  authorize("tradesperson"),
  getTradespersonProfile
);

router.post(
  "/profile/photo",
  protect,
  authorize("tradesperson"),
  upload.single("photo"),
  uploadMyProfilePhoto
);

router.put(
  "/profile",
  protect,
  authorize("tradesperson"),
  updateProfileValidator,
  validate,
  updateTradespersonProfile
);

router.post(
  "/verification",
  protect,
  authorize("tradesperson"),
  
  upload.array("documents", 5),
  submitVerificationDocuments
);

router.post(
  "/portfolio",
  protect,
  authorize("tradesperson"),
  upload.single("photo"),
  addPortfolio
);

router.get(
  "/portfolio",
  protect,
  authorize("tradesperson"),
  getMyPortfolio
);

router.put(
  "/portfolio/:id",
  protect,
  authorize("tradesperson"),
  updatePortfolio
);

router.delete(
  "/portfolio/:id",
  protect,
  authorize("tradesperson"),
  removePortfolio
);

router.get(
  "/favorites",
  protect,
  authorize("customer"),
  fetchFavorites
);

router.post(
  "/:id/favorite",
  protect,
  authorize("customer"),
  saveFavorite
);

router.delete(
  "/:id/favorite",
  protect,
  authorize("customer"),
  deleteFavorite
);

router.get("/:id",
   getPublicProfile);
module.exports = router;
