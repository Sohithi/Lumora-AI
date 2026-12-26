
const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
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
      required: true,
      trim: true,
      maxlength: 2000
    },

    order: {
      type: Number,
      required: true,
      min: 1
    },

    estimatedDuration: {
      type: Number,
      default: 30,
      min: 1
    },

    learningObjectives: {
      type: [String],
      default: []
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft"
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate topic positions within a course
topicSchema.index(
  { course: 1, order: 1 },
  { unique: true }
);

module.exports = mongoose.model("Topic", topicSchema);
