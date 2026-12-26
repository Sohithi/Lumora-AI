
const AssessmentAttempt = require("../models/AssessmentAttempt");

// Get the logged-in student's assessment history
const getMyAssessmentAttempts = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can view their assessment history."
      });
    }

    const attempts = await AssessmentAttempt.find({
      student: req.user._id
    })
      .populate({
        path: "assessment",
        select: "title description durationMinutes totalMarks passingMarks resultsReleased"
      })
      .sort({ createdAt: -1 });

    const history = attempts.map((attempt) => {
      const assessment = attempt.assessment;

      if (!assessment) {
        return null;
      }

      const isCompleted =
        attempt.status === "submitted" ||
        attempt.status === "expired";

      const resultReleased = assessment.resultsReleased === true;

      return {
        attemptId: attempt._id,
        assessmentId: assessment._id,
        assessmentTitle: assessment.title,
        description: assessment.description,
        attemptNumber: attempt.attemptNumber,
        status: attempt.status,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        submittedAt: attempt.submittedAt,
        durationMinutes: assessment.durationMinutes,
        totalMarks: attempt.totalMarks,

        score: isCompleted ? attempt.score : null,
        percentage: isCompleted ? attempt.percentage : null,
        passed: isCompleted ? attempt.passed : null,

        resultsReleased: resultReleased,

        answers:
          isCompleted && resultReleased
            ? attempt.answers
            : undefined
      };
    }).filter(Boolean);

    return res.status(200).json({
      success: true,
      count: history.length,
      attempts: history
    });

  } catch (error) {
    console.error("Get assessment history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assessment history."
    });
  }
};

module.exports = {
  getMyAssessmentAttempts
};
