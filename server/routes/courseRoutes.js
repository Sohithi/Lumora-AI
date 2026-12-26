
const express = require("express");
const router = express.Router();

const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse
} = require("../controllers/courseController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// View courses - all authenticated users
router.get("/", protect, getCourses);

// View a single course - all authenticated users
router.get("/:id", protect, getCourseById);

// Create course - Admin only
router.post(
  "/",
  protect,
  authorize("admin"),
  createCourse
);

// Update course - Admin only
router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateCourse
);

// Delete course - Admin only
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteCourse
);

module.exports = router;
