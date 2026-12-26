
const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },

    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
      default: null
    },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },

    instructions: {
      type: String,
      default: "Read each question carefully before selecting your answer."
    },

    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: 180,
      default: 30
    },

    totalMarks: {
      type: Number,
      default: 0,
      min: 0
    },

    passingMarks: {
      type: Number,
      default: 0,
      min: 0
    },

    maxAttempts: {
      type: Number,
      default: 1,
      min: 1
    },

    shuffleQuestions: {
      type: Boolean,
      default: false
    },

    shuffleOptions: {
      type: Boolean,
      default: false
    },

    resultsReleased: {
      type: Boolean,
      default: false
    },

    availableFrom: {
      type: Date,
      default: null
    },

    availableUntil: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft"
    }
  },
  {
    timestamps: true
  }
);

assessmentSchema.index({ course: 1, status: 1 });
assessmentSchema.index({ instructor: 1 });

module.exports = mongoose.model("Assessment", assessmentSchema);
