
const mongoose = require("mongoose");

const Assessment = require("../models/Assessment");
const Question = require("../models/Question");
const AssessmentAttempt = require("../models/AssessmentAttempt");
const Course = require("../models/Course");
const Topic = require("../models/Topic");
const Enrollment = require("../models/Enrollment");

// CREATE AN ASSESSMENT
const createAssessment = async (req, res) => {
  try {
    const {
      courseId,
      topicId,
      title,
      description,
      instructions,
      durationMinutes,
      passingMarks,
      maxAttempts
    } = req.body;

    if (
      !courseId ||
      !mongoose.isValidObjectId(courseId) ||
      typeof title !== "string" ||
      title.trim().length < 3 ||
      !Number.isInteger(durationMinutes)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid course, title and duration are required."
      });
    }

    if (durationMinutes < 1 || durationMinutes > 180) {
      return res.status(400).json({
        success: false,
        message: "Duration must be between 1 and 180 minutes."
      });
    }

    if (
      passingMarks !== undefined &&
      (!Number.isFinite(passingMarks) || passingMarks < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Passing marks must be non-negative."
      });
    }

    if (
      maxAttempts !== undefined &&
      (!Number.isInteger(maxAttempts) || maxAttempts < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Maximum attempts must be at least 1."
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    if (
      req.user.role !== "admin" &&
      course.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot create assessments for this course."
      });
    }

    if (topicId) {
      if (!mongoose.isValidObjectId(topicId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid topic ID."
        });
      }

      const topic = await Topic.findOne({
        _id: topicId,
        course: courseId
      });

      if (!topic) {
        return res.status(400).json({
          success: false,
          message: "Selected topic does not belong to this course."
        });
      }
    }

    const assessment = await Assessment.create({
      course: courseId,
      topic: topicId || null,
      instructor: req.user._id,
      title: title.trim(),
      description,
      instructions,
      durationMinutes,
      passingMarks: passingMarks ?? 0,
      maxAttempts: maxAttempts ?? 1
    });

    res.status(201).json({
      success: true,
      message: "Assessment created successfully!",
      assessment
    });

  } catch (error) {
    console.error("Create assessment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create assessment."
    });
  }
};


// GET ASSESSMENTS FOR A COURSE
const getCourseAssessments = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID."
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    const isOwner =
      req.user.role === "admin" ||
      course.instructor.toString() === req.user._id.toString();

    if (!isOwner) {
      if (course.status !== "published") {
        return res.status(404).json({
          success: false,
          message: "Course not found."
        });
      }

      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
        status: { $in: ["active", "completed"] }
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: "Enroll in this course to access assessments."
        });
      }
    }

    const filter = { course: courseId };

    if (!isOwner) {
      filter.status = "published";
    }

    const assessments = await Assessment.find(filter)
      .select("-__v")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assessments.length,
      assessments
    });

  } catch (error) {
    console.error("Get assessments error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch assessments."
    });
  }
};


// GET INSTRUCTOR ASSESSMENTS
const getInstructorAssessments = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { instructor: req.user._id };

    const assessments = await Assessment.find(filter)
      .select("-__v")
      .populate("course", "title")
      .populate("instructor", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assessments.length,
      assessments
    });

  } catch (error) {
    console.error("Get instructor assessments error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch assessments."
    });
  }
};


// PUBLISH AN ASSESSMENT
const publishAssessment = async (req, res) => {
  try {
    const { assessmentId } = req.params;

    if (!mongoose.isValidObjectId(assessmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessment ID."
      });
    }

    const assessment = await Assessment.findById(assessmentId);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found."
      });
    }

    if (
      req.user.role !== "admin" &&
      assessment.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot publish this assessment."
      });
    }

    if (assessment.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft assessments can be published."
      });
    }

    const approvedQuestions = await Question.find({
      assessment: assessmentId,
      approvalStatus: "approved"
    });

    const totalMarks = approvedQuestions.reduce(
      (total, question) => total + Number(question.marks || 0),
      0
    );

    console.log("\n========== PUBLISH ASSESSMENT DEBUG ==========");
    console.log("Assessment ID:", assessmentId);
    console.log("Passing marks:", assessment.passingMarks);
    console.log("Approved questions count:", approvedQuestions.length);
    console.log(
      "Approved question marks:",
      approvedQuestions.map((q) => Number(q.marks))
    );
    console.log("Calculated total marks:", totalMarks);
    console.log("==============================================\n");

    if (approvedQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Approve at least one question before publishing."
      });
    }

    if (Number(assessment.passingMarks) > totalMarks) {
      return res.status(400).json({
        success: false,
        message: "Passing marks cannot exceed total marks.",
        debug: {
          passingMarks: Number(assessment.passingMarks),
          calculatedTotalMarks: totalMarks,
          approvedQuestionsCount: approvedQuestions.length
        }
      });
    }

    assessment.totalMarks = totalMarks;
    assessment.status = "published";

    await assessment.save();

    res.status(200).json({
      success: true,
      message: "Assessment published successfully!",
      assessment
    });

  } catch (error) {
    console.error("Publish assessment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to publish assessment."
    });
  }
};


// DELETE ASSESSMENT COMPLETELY
const deleteAssessment = async (req, res) => {
  try {
    const { assessmentId } = req.params;

    if (!mongoose.isValidObjectId(assessmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessment ID."
      });
    }

    const assessment = await Assessment.findById(assessmentId);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found."
      });
    }

    // Only admin or assessment owner can delete
    if (
      req.user.role !== "admin" &&
      assessment.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this assessment."
      });
    }

    // Delete all related questions
    const deletedQuestions = await Question.deleteMany({
      assessment: assessmentId
    });

    // Delete all student attempts and result history
    const deletedAttempts = await AssessmentAttempt.deleteMany({
      assessment: assessmentId
    });

    // Delete the assessment itself
    await Assessment.findByIdAndDelete(assessmentId);

    console.log("Assessment deleted:", assessmentId);
    console.log("Questions deleted:", deletedQuestions.deletedCount);
    console.log("Attempts deleted:", deletedAttempts.deletedCount);

    return res.status(200).json({
      success: true,
      message: "Assessment and all related data deleted successfully.",
      deleted: {
        questions: deletedQuestions.deletedCount,
        attempts: deletedAttempts.deletedCount
      }
    });

  } catch (error) {
    console.error("Delete assessment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete assessment."
    });
  }
};


// EXPORT CONTROLLERS
module.exports = {
  createAssessment,
  getCourseAssessments,
  getInstructorAssessments,
  publishAssessment,
  deleteAssessment
};
