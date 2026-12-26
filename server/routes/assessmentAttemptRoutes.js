
const express = require("express");
const router = express.Router();

const {
  startAssessment,
  saveAnswer,
  submitAssessment
} = require("../controllers/assessmentAttemptController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Start an assessment
router.post(
  "/:assessmentId/start",
  protect,
  authorize("student"),
  startAssessment
);

// Save an answer
router.patch(
  "/:attemptId/answer",
  protect,
  authorize("student"),
  saveAnswer
);

// Submit an assessment
router.post(
  "/:attemptId/submit",
  protect,
  authorize("student"),
  submitAssessment
);

module.exports = router;
