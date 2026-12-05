const express = require("express");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const {
  getStartups,
  getStartupById,
  getIndustries,
  getFounder
} = require("../controllers/startupController");

const {
  getMatches
} = require("../controllers/matchingController");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getStartups);

router.get("/industries", getIndustries);

// New matching route
router.get("/match", getMatches);

router.get(
  "/:startupId/founders/:founderId",
  getFounder
);

router.get("/:id", getStartupById);

module.exports = router;