
const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true
    },

    questionText: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    questionType: {
      type: String,
      enum: ["mcq"],
      default: "mcq"
    },

    options: {
      type: [
        {
          text: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
          }
        }
      ],
      validate: {
        validator: function (options) {
          return options.length >= 2 && options.length <= 6;
        },
        message: "A question must have between 2 and 6 options."
      }
    },

    correctOption: {
      type: Number,
      required: true,
      min: 0
    },

    marks: {
      type: Number,
      required: true,
      min: 1
    },

    explanation: {
      type: String,
      default: "",
      maxlength: 1000
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium"
    },

    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
      default: null
    },

    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    }
  },
  {
    timestamps: true
  }
);

// Validate correct option index
questionSchema.pre("validate", function () {
  if (
    Array.isArray(this.options) &&
    this.correctOption >= this.options.length
  ) {
    this.invalidate(
      "correctOption",
      "Correct option must match one of the available options."
    );
  }
});

questionSchema.index({ assessment: 1, approvalStatus: 1 });

module.exports = mongoose.model("Question", questionSchema);
