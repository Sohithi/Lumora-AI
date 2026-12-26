
const mongoose = require("mongoose");

const Assessment = require("../models/Assessment");
const AssessmentAttempt = require("../models/AssessmentAttempt");

// Get analytics for an instructor's assessment
const getAssessmentAnalytics = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const instructorId = req.user._id;

    if (req.user.role !== "instructor") {
      return res.status(403).json({
        success: false,
        message: "Only instructors can view assessment analytics."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(assessmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessment ID."
      });
    }

    // Verify that this assessment belongs to the instructor
    const assessment = await Assessment.findOne({
      _id: assessmentId,
      instructor: instructorId
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found or access denied."
      });
    }

    const attempts = await AssessmentAttempt.find({
      assessment: assessmentId,
      status: { $in: ["submitted", "expired"] }
    })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });

    const totalAttempts = attempts.length;

    const uniqueStudents = new Set(
      attempts
        .filter((attempt) => attempt.student)
        .map((attempt) => attempt.student._id.toString())
    );

    const scores = attempts.map((attempt) => attempt.score);

    const totalScore = scores.reduce(
      (sum, score) => sum + score,
      0
    );

    const averageScore = totalAttempts > 0
      ? Number((totalScore / totalAttempts).toFixed(2))
      : 0;

    const highestScore = totalAttempts > 0
      ? Math.max(...scores)
      : 0;

    const lowestScore = totalAttempts > 0
      ? Math.min(...scores)
      : 0;

    const passedAttempts = attempts.filter(
      (attempt) => attempt.passed
    ).length;

    const failedAttempts = totalAttempts - passedAttempts;

    const passPercentage = totalAttempts > 0
      ? Number(((passedAttempts / totalAttempts) * 100).toFixed(2))
      : 0;

    // Individual student performance
    const studentPerformance = attempts.map((attempt) => ({
      studentId: attempt.student?._id || null,
      studentName: attempt.student?.name || "Unknown Student",
      email: attempt.student?.email || "",
      attemptId: attempt._id,
      attemptNumber: attempt.attemptNumber,
      score: attempt.score,
      totalMarks: attempt.totalMarks,
      percentage: attempt.percentage,
      passed: attempt.passed,
      status: attempt.status,
      submittedAt: attempt.submittedAt
    }));

    return res.status(200).json({
      success: true,
      analytics: {
        assessment: {
          id: assessment._id,
          title: assessment.title,
          totalMarks: assessment.totalMarks,
          passingMarks: assessment.passingMarks,
          resultsReleased: assessment.resultsReleased
        },
        summary: {
          totalStudents: uniqueStudents.size,
          totalAttempts,
          averageScore,
          highestScore,
          lowestScore,
          passedAttempts,
          failedAttempts,
          passPercentage
        },
        studentPerformance
      }
    });

  } catch (error) {
    console.error("Assessment analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assessment analytics."
    });
  }
};

module.exports = {
  getAssessmentAnalytics
};
