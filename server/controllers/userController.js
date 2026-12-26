
const mongoose = require("mongoose");
const User = require("../models/User");

// Get all students
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("-password -__v")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    console.error("Get students error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch students."
    });
  }
};

// Get all instructors
const getInstructors = async (req, res) => {
  try {
    const instructors = await User.find({ role: "instructor" })
      .select("-password -__v")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: instructors.length,
      instructors
    });
  } catch (error) {
    console.error("Get instructors error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch instructors."
    });
  }
};

// Activate or deactivate a student/instructor
const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID."
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false."
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: userId,
        role: { $in: ["student", "instructor"] }
      },
      { $set: { isActive } },
      { new: true, runValidators: true }
    ).select("-password -__v");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Student or instructor not found."
      });
    }

    res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "deactivated"} successfully.`,
      user
    });
  } catch (error) {
    console.error("Update user status error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update user status."
    });
  }
};

module.exports = {
  getStudents,
  getInstructors,
  updateUserStatus
};
