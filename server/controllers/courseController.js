
const mongoose = require("mongoose");
const Course = require("../models/Course");
const User = require("../models/User");

// @desc Create a new course
// @route POST /api/courses
// @access Admin only
const createCourse = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      thumbnail,
      status
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required."
      });
    }

    const course = await Course.create({
      title,
      description,
      category,
      difficulty,
      thumbnail,
      status: status || "draft",
      instructor: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully.",
      course
    });
  } catch (error) {
    console.error("Create course error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create course."
    });
  }
};

// @desc Get available courses
// @route GET /api/courses
// @access Authenticated users
const getCourses = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "student") {
      filter = { status: "published" };
    } else if (req.user.role === "instructor") {
      filter = {
        $or: [
          { status: "published" },
          { instructor: req.user._id }
        ]
      };
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view courses."
      });
    }

    const courses = await Course.find(filter)
      .populate("instructor", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    console.error("Get courses error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch courses."
    });
  }
};

// @desc Get a single course
// @route GET /api/courses/:id
// @access Authenticated users
const getCourseById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID."
      });
    }

    const course = await Course.findById(req.params.id)
      .populate("instructor", "name email");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    const instructorId = course.instructor?._id?.toString();

    const isOwner =
      instructorId === req.user._id.toString();

    const canView =
      course.status === "published" ||
      req.user.role === "admin" ||
      (req.user.role === "instructor" && isOwner);

    if (!canView) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this course."
      });
    }

    return res.status(200).json({
      success: true,
      course
    });
  } catch (error) {
    console.error("Get course error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch course."
    });
  }
};

// @desc Update a course, including instructor assignment
// @route PUT /api/courses/:id
// @access Admin only
const updateCourse = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID."
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "difficulty",
      "thumbnail",
      "status"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    });

    // Allow only an existing instructor to be assigned
    if (req.body.instructor !== undefined) {
      if (!mongoose.isValidObjectId(req.body.instructor)) {
        return res.status(400).json({
          success: false,
          message: "Invalid instructor ID."
        });
      }

      const instructor = await User.findOne({
        _id: req.body.instructor,
        role: "instructor"
      });

      if (!instructor) {
        return res.status(400).json({
          success: false,
          message: "Selected instructor does not exist."
        });
      }

      course.instructor = instructor._id;
    }

    await course.save();

    const updatedCourse = await Course.findById(course._id)
      .populate("instructor", "name email");

    return res.status(200).json({
      success: true,
      message: "Course updated successfully.",
      course: updatedCourse
    });
  } catch (error) {
    console.error("Update course error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update course."
    });
  }
};

// @desc Delete a course
// @route DELETE /api/courses/:id
// @access Admin only
const deleteCourse = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID."
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    await course.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully."
    });
  } catch (error) {
    console.error("Delete course error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete course."
    });
  }
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse
};
