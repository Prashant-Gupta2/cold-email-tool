const express = require("express");

const {
  updateProfile,
  getProfile,
  uploadResume
} = require("../controllers/profileController");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const upload = require(
  "../middleware/uploadMiddleware"
);

const router = express.Router();

// Protect all profile routes
router.use(authMiddleware);

router.put("/", updateProfile);

router.get("/", getProfile);

router.post(
  "/resume",
  upload.single("resume"),
  uploadResume
);

module.exports = router;