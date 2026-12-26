
const express = require("express");
const router = express.Router();

const {
  enrollInCourse,
  getMyEnrollments
} = require("../controllers/enrollmentController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Enroll in a course
router.post("/", protect, authorize("student"), enrollInCourse);

// Get logged-in student's enrollments
router.get("/my", protect, authorize("student"), getMyEnrollments);

module.exports = router;
