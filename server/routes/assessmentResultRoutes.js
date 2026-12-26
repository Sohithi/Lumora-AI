
const express = require("express");
const router = express.Router();

const {
  getMyAssessmentAttempts
} = require("../controllers/assessmentResultController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Get logged-in student's assessment history
router.get(
  "/my-history",
  protect,
  authorize("student"),
  getMyAssessmentAttempts
);

module.exports = router;
