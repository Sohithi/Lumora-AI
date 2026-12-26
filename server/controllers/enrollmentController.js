
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Enroll student in a published course
const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required."
      });
    }

    const course = await Course.findOne({
      _id: courseId,
      status: "published"
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Published course not found."
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId
    });

    if (existingEnrollment) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course."
      });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId
    });

    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrollmentCount: 1 }
    });

    return res.status(201).json({
      success: true,
      message: "Successfully enrolled in the course!",
      enrollment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course."
      });
    }

    console.error("Enrollment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to enroll in course."
    });
  }
};

// Get logged-in student's enrollments
const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user._id,
      status: { $ne: "cancelled" }
    })
      .populate("course")
      .sort({ enrolledAt: -1 });

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments
    });

  } catch (error) {
    console.error("Fetch Enrollments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrollments."
    });
  }
};

module.exports = {
  enrollInCourse,
  getMyEnrollments
};
