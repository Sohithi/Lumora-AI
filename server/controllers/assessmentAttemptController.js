
const mongoose = require("mongoose");

const Assessment = require("../models/Assessment");
const AssessmentAttempt = require("../models/AssessmentAttempt");
const Question = require("../models/Question");
const Enrollment = require("../models/Enrollment");

const FINALIZATION_LOCK_TIMEOUT = 60 * 1000;

// ==========================================
// BUILD RESULT RESPONSE
// ==========================================
const buildResult = (attempt, assessment) => {
  const result = {
    attemptId: attempt._id,
    score: attempt.score,
    totalMarks: attempt.totalMarks,
    percentage: attempt.percentage,
    passed: attempt.passed,
    status: attempt.status,
    submittedAt: attempt.submittedAt
  };

  if (assessment.resultsReleased === true) {
    result.answers = attempt.answers;
  }

  return result;
};


// ==========================================
// EVALUATE AN ATTEMPT
// ==========================================
const evaluateAttempt = async (attempt, assessment, expired = false) => {
  const questions = await Question.find({
    assessment: attempt.assessment,
    approvalStatus: "approved"
  });

  let score = 0;

  for (const answer of attempt.answers) {
    const question = questions.find(
      (item) => item._id.toString() === answer.question.toString()
    );

    const isCorrect = Boolean(
      question &&
      answer.selectedOption !== null &&
      answer.selectedOption === question.correctOption
    );

    answer.isCorrect = isCorrect;
    answer.marksAwarded = isCorrect && question
      ? question.marks
      : 0;

    score += answer.marksAwarded;
  }

  const totalMarks = questions.reduce(
    (total, question) => total + question.marks,
    0
  );

  attempt.score = score;
  attempt.totalMarks = totalMarks;

  attempt.percentage = totalMarks > 0
    ? Number(((score / totalMarks) * 100).toFixed(2))
    : 0;

  attempt.passed = score >= assessment.passingMarks;
  attempt.submittedAt = new Date();
  attempt.status = expired ? "expired" : "submitted";
  attempt.finalizationStartedAt = null;

  await attempt.save();

  return attempt;
};


// ==========================================
// ATOMIC FINALIZATION
// ==========================================
const finalizeAttempt = async (
  attemptId,
  studentId,
  assessment,
  expired = false
) => {
  const now = new Date();

  // Only one request can acquire the finalization lock.
  let attempt = await AssessmentAttempt.findOneAndUpdate(
    {
      _id: attemptId,
      student: studentId,
      status: "in-progress"
    },
    {
      $set: {
        status: "finalizing",
        finalizationStartedAt: now
      }
    },
    { new: true }
  );

  // If another request already acquired the lock,
  // check whether the attempt has already been finalized.
  if (!attempt) {
    const existing = await AssessmentAttempt.findOne({
      _id: attemptId,
      student: studentId
    });

    if (!existing) {
      return {
        error: "Attempt not found.",
        statusCode: 404
      };
    }

    if (
      existing.status === "submitted" ||
      existing.status === "expired"
    ) {
      return {
        attempt: existing,
        alreadyFinalized: true
      };
    }

    if (existing.status === "finalizing") {
      const lockTime = existing.finalizationStartedAt
        ? new Date(existing.finalizationStartedAt).getTime()
        : 0;

      const lockIsStale =
        !lockTime ||
        now.getTime() - lockTime > FINALIZATION_LOCK_TIMEOUT;

      if (!lockIsStale) {
        return {
          error: "Your assessment is currently being evaluated. Please try again shortly.",
          statusCode: 409
        };
      }

      // Recover a finalization lock left behind by a failed request.
      const staleLockTime = existing.finalizationStartedAt;

      attempt = await AssessmentAttempt.findOneAndUpdate(
        {
          _id: attemptId,
          student: studentId,
          status: "finalizing",
          finalizationStartedAt: staleLockTime
        },
        {
          $set: {
            finalizationStartedAt: now
          }
        },
        { new: true }
      );

      if (!attempt) {
        return {
          error: "Assessment evaluation is already in progress.",
          statusCode: 409
        };
      }

      expired = new Date() >= attempt.expiresAt;
    } else {
      return {
        error: "Active assessment attempt not found.",
        statusCode: 404
      };
    }
  }

  try {
    await evaluateAttempt(attempt, assessment, expired);

    return {
      attempt,
      alreadyFinalized: false
    };
  } catch (error) {
    // Release the lock if evaluation fails so it can be retried.
    await AssessmentAttempt.updateOne(
      {
        _id: attempt._id,
        status: "finalizing",
        finalizationStartedAt: now
      },
      {
        $set: {
          status: "in-progress",
          finalizationStartedAt: null
        }
      }
    );

    throw error;
  }
};


// ==========================================
// RESUME AN EXISTING ATTEMPT
// ==========================================
const resumeAttempt = async (attempt, assessment, res) => {
  const now = new Date();

  const questions = await Question.find({
    assessment: assessment._id,
    approvalStatus: "approved"
  }).select("_id questionText options marks difficulty");

  return res.status(200).json({
    success: true,
    message: "Resuming your existing attempt.",
    attempt,
    questions,
    remainingSeconds: Math.max(
      0,
      Math.floor((attempt.expiresAt - now) / 1000)
    )
  });
};


// ==========================================
// 1. START AN ASSESSMENT
// ==========================================
const startAssessment = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const studentId = req.user._id;

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can attempt assessments."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(assessmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessment ID."
      });
    }

    const assessment = await Assessment.findOne({
      _id: assessmentId,
      status: "published"
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Published assessment not found."
      });
    }

    const now = new Date();

    if (assessment.availableFrom && now < assessment.availableFrom) {
      return res.status(400).json({
        success: false,
        message: "Assessment is not available yet."
      });
    }

    if (assessment.availableUntil && now > assessment.availableUntil) {
      return res.status(400).json({
        success: false,
        message: "Assessment availability has ended."
      });
    }

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: assessment.course,
      status: { $in: ["active", "completed"] }
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "You must be enrolled in this course."
      });
    }

    const approvedQuestions = await Question.find({
      assessment: assessmentId,
      approvalStatus: "approved"
    }).select("_id questionText options marks difficulty");

    if (approvedQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No approved questions are available."
      });
    }

    const previousAttempts = await AssessmentAttempt.find({
      assessment: assessmentId,
      student: studentId
    }).sort({ attemptNumber: -1 });

    const existingAttempt = previousAttempts.find(
      (item) => item.status === "in-progress"
    );

    if (existingAttempt) {
      if (now >= existingAttempt.expiresAt) {
        const finalized = await finalizeAttempt(
          existingAttempt._id,
          studentId,
          assessment,
          true
        );

        if (finalized.error) {
          return res.status(finalized.statusCode).json({
            success: false,
            message: finalized.error
          });
        }

        return res.status(200).json({
          success: true,
          message: "Your previous attempt expired and has been evaluated.",
          result: buildResult(finalized.attempt, assessment)
        });
      }

      return resumeAttempt(existingAttempt, assessment, res);
    }

    const finalizingAttempt = previousAttempts.find(
      (item) => item.status === "finalizing"
    );

    if (finalizingAttempt) {
      return res.status(409).json({
        success: false,
        message: "Your previous attempt is being evaluated. Please try again shortly."
      });
    }

    const completedAttempts = previousAttempts.filter(
      (item) =>
        item.status === "submitted" ||
        item.status === "expired"
    ).length;

    if (completedAttempts >= assessment.maxAttempts) {
      return res.status(403).json({
        success: false,
        message: "Maximum number of attempts reached."
      });
    }

    const attemptNumber = completedAttempts + 1;

    const startedAt = now;

    const expiresAt = new Date(
      now.getTime() + assessment.durationMinutes * 60 * 1000
    );

    let questions = [...approvedQuestions];

    if (assessment.shuffleQuestions) {
      questions.sort(() => Math.random() - 0.5);
    }

    const attempt = await AssessmentAttempt.create({
      assessment: assessmentId,
      student: studentId,
      attemptNumber,
      startedAt,
      expiresAt,
      totalMarks: assessment.totalMarks,
      answers: questions.map((question) => ({
        question: question._id,
        selectedOption: null
      }))
    });

    return res.status(201).json({
      success: true,
      message: "Assessment started successfully.",
      attempt,
      questions,
      remainingSeconds: assessment.durationMinutes * 60
    });

  } catch (error) {
    console.error("Start assessment error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An attempt already exists. Please refresh and try again."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to start assessment."
    });
  }
};


// ==========================================
// 2. SAVE OR UPDATE AN ANSWER
// ==========================================
const saveAnswer = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { questionId, selectedOption } = req.body;
    const studentId = req.user._id;

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can submit answers."
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(attemptId) ||
      !mongoose.Types.ObjectId.isValid(questionId) ||
      !Number.isInteger(selectedOption) ||
      selectedOption < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid attempt ID, question ID and selected option are required."
      });
    }

    const attempt = await AssessmentAttempt.findOne({
      _id: attemptId,
      student: studentId
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Assessment attempt not found."
      });
    }

    if (attempt.status !== "in-progress") {
      return res.status(400).json({
        success: false,
        message: "This assessment is no longer accepting answers."
      });
    }

    const now = new Date();

    if (now >= attempt.expiresAt) {
      const assessment = await Assessment.findById(attempt.assessment);

      if (assessment) {
        const finalized = await finalizeAttempt(
          attemptId,
          studentId,
          assessment,
          true
        );

        if (finalized.error) {
          return res.status(finalized.statusCode).json({
            success: false,
            message: finalized.error
          });
        }
      }

      return res.status(400).json({
        success: false,
        message: "Assessment time has expired. Your attempt has been finalized."
      });
    }

    const question = await Question.findOne({
      _id: questionId,
      assessment: attempt.assessment,
      approvalStatus: "approved"
    }).select("_id options");

    if (!question || selectedOption >= question.options.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid question or option."
      });
    }

    // Atomic update: it succeeds only while the attempt is in progress.
    const updatedAttempt = await AssessmentAttempt.findOneAndUpdate(
      {
        _id: attemptId,
        student: studentId,
        status: "in-progress",
        expiresAt: { $gt: now },
        "answers.question": questionId
      },
      {
        $set: {
          "answers.$.selectedOption": selectedOption
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedAttempt) {
      return res.status(409).json({
        success: false,
        message: "The attempt has expired or submission has already started. Answer was not saved."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Answer saved successfully."
    });

  } catch (error) {
    console.error("Save answer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save answer."
    });
  }
};


// ==========================================
// 3. SUBMIT AND EVALUATE ASSESSMENT
// ==========================================
const submitAssessment = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const studentId = req.user._id;

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can submit assessments."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt ID."
      });
    }

    const attempt = await AssessmentAttempt.findOne({
      _id: attemptId,
      student: studentId
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Assessment attempt not found."
      });
    }

    const assessment = await Assessment.findById(attempt.assessment);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found."
      });
    }

    // Return the existing result if this attempt was already submitted.
    if (
      attempt.status === "submitted" ||
      attempt.status === "expired"
    ) {
      return res.status(200).json({
        success: true,
        message: "This assessment has already been finalized.",
        result: buildResult(attempt, assessment)
      });
    }

    const expired = new Date() >= attempt.expiresAt;

    const finalized = await finalizeAttempt(
      attemptId,
      studentId,
      assessment,
      expired
    );

    if (finalized.error) {
      return res.status(finalized.statusCode).json({
        success: false,
        message: finalized.error
      });
    }

    return res.status(200).json({
      success: true,
      message: expired
        ? "Assessment time expired. Your attempt was automatically evaluated."
        : finalized.alreadyFinalized
          ? "This assessment has already been finalized."
          : "Assessment submitted successfully.",
      result: buildResult(finalized.attempt, assessment)
    });

  } catch (error) {
    console.error("Submit assessment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit assessment."
    });
  }
};


module.exports = {
  startAssessment,
  saveAnswer,
  submitAssessment
};
