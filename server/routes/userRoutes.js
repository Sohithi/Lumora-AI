
const express = require("express");
const router = express.Router();

const {
  getStudents,
  getInstructors,
  updateUserStatus
} = require("../controllers/userController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// All routes below are Admin-only
router.use(protect, authorize("admin"));

// Get all students
router.get("/students", getStudents);

// Get all instructors
router.get("/instructors", getInstructors);

// Activate or deactivate a student/instructor
router.patch("/:userId/status", updateUserStatus);

module.exports = router;
