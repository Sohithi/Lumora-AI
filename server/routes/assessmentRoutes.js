
const express = require("express");
const router = express.Router();

const {
  createAssessment,
  getCourseAssessments,
  getInstructorAssessments,
  publishAssessment,
  deleteAssessment
} = require("../controllers/assessmentController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Create assessment
router.post(
  "/",
  protect,
  authorize("admin", "instructor"),
  createAssessment
);

// Get instructor assessments
router.get(
  "/instructor/my",
  protect,
  authorize("admin", "instructor"),
  getInstructorAssessments
);

// Get assessments for a course
router.get(
  "/course/:courseId",
  protect,
  getCourseAssessments
);

// Publish assessment
router.patch(
  "/:assessmentId/publish",
  protect,
  authorize("admin", "instructor"),
  publishAssessment
);

// Delete assessment completely
router.delete(
  "/:assessmentId",
  protect,
  authorize("admin", "instructor"),
  deleteAssessment
);

module.exports = router;
