
const express = require("express");
const router = express.Router();

const {
  createQuestion,
  getAssessmentQuestions,
  approveQuestion,
  generateAIQuestions
} = require("../controllers/questionController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Instructor/Admin creates questions manually
router.post(
  "/",
  protect,
  authorize("admin", "instructor"),
  createQuestion
);

// Generate questions using Gemini AI
router.post(
  "/generate-ai",
  protect,
  authorize("instructor", "admin"),
  generateAIQuestions
);

// Get questions for an assessment
router.get(
  "/assessment/:assessmentId",
  protect,
  getAssessmentQuestions
);

// Only Admin can approve questions
router.patch(
  "/:questionId/approve",
  protect,
  authorize("admin"),
  approveQuestion
);

module.exports = router;
