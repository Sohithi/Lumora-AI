
const express = require("express");
const router = express.Router();

const {
  getAssessmentAnalytics
} = require("../controllers/assessmentAnalyticsController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Get analytics for an instructor's assessment
router.get(
  "/:assessmentId",
  protect,
  authorize("instructor"),
  getAssessmentAnalytics
);

module.exports = router;
