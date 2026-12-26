
const mongoose = require("mongoose");

const learningMaterialSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },

    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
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
      default: "",
      maxlength: 1000
    },

    type: {
      type: String,
      enum: ["text", "video", "pdf", "link"],
      required: true
    },

    content: {
      type: String,
      default: ""
    },

    resourceUrl: {
      type: String,
      default: ""
    },

    // Uploaded file information
    fileName: {
      type: String,
      default: ""
    },

    filePath: {
      type: String,
      default: ""
    },

    fileSize: {
      type: Number,
      default: 0
    },

    mimeType: {
      type: String,
      default: ""
    },

    order: {
      type: Number,
      required: true,
      min: 1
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

learningMaterialSchema.index(
  { topic: 1, order: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "LearningMaterial",
  learningMaterialSchema
);
