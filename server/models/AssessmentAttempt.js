
const mongoose = require("mongoose");

const assessmentAttemptSchema = new mongoose.Schema(
  {
    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    attemptNumber: {
      type: Number,
      required: true,
      min: 1
    },

    answers: [
      {
        question: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Question",
          required: true
        },
        selectedOption: {
          type: Number,
          min: 0,
          default: null
        },
        isCorrect: {
          type: Boolean,
          default: false
        },
        marksAwarded: {
          type: Number,
          default: 0,
          min: 0
        }
      }
    ],

    startedAt: {
      type: Date,
      required: true,
      default: Date.now
    },

    expiresAt: {
      type: Date,
      required: true
    },

    submittedAt: {
      type: Date,
      default: null
    },

    // finalizing is an internal lock during grading.
    status: {
      type: String,
      enum: ["in-progress", "finalizing", "submitted", "expired"],
      default: "in-progress"
    },

    finalizationStartedAt: {
      type: Date,
      default: null
    },

    score: {
      type: Number,
      default: 0,
      min: 0
    },

    totalMarks: {
      type: Number,
      default: 0,
      min: 0
    },

    percentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    passed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Unique attempt number per student and assessment.
assessmentAttemptSchema.index(
  { student: 1, assessment: 1, attemptNumber: 1 },
  { unique: true }
);

// Only one in-progress attempt per student and assessment.
assessmentAttemptSchema.index(
  { student: 1, assessment: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "in-progress" }
  }
);

assessmentAttemptSchema.index({
  assessment: 1,
  student: 1,
  status: 1
});

module.exports = mongoose.model(
  "AssessmentAttempt",
  assessmentAttemptSchema
);
