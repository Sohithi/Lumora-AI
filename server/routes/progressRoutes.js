
const express = require("express");
const router = express.Router();

const {
  completeMaterial,
  getCourseProgress,
  getStudentDashboard
} = require("../controllers/progressController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Get student's academic dashboard
router.get(
  "/dashboard",
  protect,
  authorize("student"),
  getStudentDashboard
);

// Get student's course progress
router.get(
  "/course/:courseId",
  protect,
  authorize("student"),
  getCourseProgress
);

// Mark a lesson as completed
router.post(
  "/complete/:materialId",
  protect,
  authorize("student"),
  completeMaterial
);

module.exports = router;
