
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser
} = require("../controllers/authController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Public authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Any authenticated user
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// Admin-only route
router.get("/admin-access", protect, authorize("admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access granted"
  });
});

// Instructor-only route
router.get(
  "/instructor-access",
  protect,
  authorize("instructor"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Instructor access granted"
    });
  }
);

// Student-only route
router.get("/student-access", protect, authorize("student"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student access granted"
  });
});

module.exports = router;
