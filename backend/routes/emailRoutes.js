const express = require("express");
const rateLimit = require("express-rate-limit");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const {
  generateColdEmail,
  updateEmail,
  sendEmail,
  getEmailHistory,
  getEmailById,
  deleteEmail
} = require("../controllers/emailController");

const router = express.Router();

router.use(authMiddleware);

const sendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: {
    message: "Test email limit reached"
  }
});

router.post("/generate", generateColdEmail);

router.get("/history", getEmailHistory);

router.get("/:id", getEmailById);

router.patch("/:id", updateEmail);

router.post("/:id/send", sendLimiter, sendEmail);

router.delete("/:id", deleteEmail);

module.exports = router;