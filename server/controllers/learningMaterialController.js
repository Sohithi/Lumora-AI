
const LearningMaterial = require("../models/LearningMaterial");
const Topic = require("../models/Topic");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const fs = require("fs");
const path = require("path");

// Helper: delete an uploaded file safely
const removeUploadedFile = (filename) => {
  if (!filename) return;

  const filePath = path.join(
    __dirname,
    "../uploads/materials",
    path.basename(filename)
  );

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// Create learning material
const createMaterial = async (req, res) => {
  try {
    const {
      topicId,
      title,
      description,
      type,
      content,
      resourceUrl
    } = req.body;

    const order = Number(req.body.order);

    if (
      !topicId ||
      !title?.trim() ||
      !["text", "video", "pdf", "link"].includes(type) ||
      !Number.isInteger(order) ||
      order < 1
    ) {
      if (req.file) removeUploadedFile(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Topic ID, title, valid material type and order are required."
      });
    }

    if (type === "text" && !content?.trim()) {
      if (req.file) removeUploadedFile(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Text content is required for text materials."
      });
    }

    if (req.file && type !== "pdf") {
      removeUploadedFile(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Uploaded files are only supported for PDF materials."
      });
    }

    if (type === "pdf" && !req.file && !resourceUrl?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Upload a PDF file or provide a PDF resource URL."
      });
    }

    if (
      ["video", "link"].includes(type) &&
      !resourceUrl?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Resource URL is required for this material type."
      });
    }

    const topic = await Topic.findById(topicId);

    if (!topic) {
      if (req.file) removeUploadedFile(req.file.filename);

      return res.status(404).json({
        success: false,
        message: "Topic not found."
      });
    }

    const course = await Course.findById(topic.course);

    if (!course) {
      if (req.file) removeUploadedFile(req.file.filename);

      return res.status(404).json({
        success: false,
        message: "Associated course not found."
      });
    }

    const isOwner =
      course.instructor.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      if (req.file) removeUploadedFile(req.file.filename);

      return res.status(403).json({
        success: false,
        message: "You cannot add materials to this course."
      });
    }

    const materialData = {
      course: course._id,
      topic: topic._id,
      title: title.trim(),
      description: description || "",
      type,
      content: type === "text" ? content : "",
      resourceUrl: req.file
        ? `/uploads/materials/${req.file.filename}`
        : resourceUrl || "",
      order
    };

    // Save uploaded PDF information
    if (req.file) {
      materialData.fileName = req.file.originalname;
      materialData.filePath = `/uploads/materials/${req.file.filename}`;
      materialData.fileSize = req.file.size;
      materialData.mimeType = req.file.mimetype;
    }

    const material = await LearningMaterial.create(materialData);

    return res.status(201).json({
      success: true,
      message: "Learning material created successfully!",
      material
    });

  } catch (error) {
    if (req.file) {
      removeUploadedFile(req.file.filename);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A material with this order already exists in this topic."
      });
    }

    console.error("Create Material Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create learning material."
    });
  }
};

// Get materials for a topic
const getTopicMaterials = async (req, res) => {
  try {
    const { topicId } = req.params;

    const topic = await Topic.findById(topicId);

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: "Topic not found."
      });
    }

    const course = await Course.findById(topic.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    const isOwner =
      course.instructor.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      if (course.status !== "published" || topic.status !== "published") {
        return res.status(404).json({
          success: false,
          message: "Learning materials not found."
        });
      }

      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: course._id,
        status: { $in: ["active", "completed"] }
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: "Enroll in this course to access learning materials."
        });
      }
    }

    const filter = { topic: topicId };

    if (!isOwner && !isAdmin) {
      filter.status = "published";
    }

    const materials = await LearningMaterial.find(filter)
      .sort({ order: 1 });

    return res.status(200).json({
      success: true,
      count: materials.length,
      materials
    });

  } catch (error) {
    console.error("Get Materials Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch learning materials."
    });
  }
};

// Update learning material
const updateMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await LearningMaterial.findById(materialId);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Learning material not found."
      });
    }

    const course = await Course.findById(material.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Associated course not found."
      });
    }

    const isOwner =
      course.instructor.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this material."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "type",
      "content",
      "resourceUrl",
      "order",
      "status"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        material[field] =
          field === "order" ? Number(req.body[field]) : req.body[field];
      }
    }

    await material.save();

    return res.status(200).json({
      success: true,
      message: "Learning material updated successfully!",
      material
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A material with this order already exists in this topic."
      });
    }

    console.error("Update Material Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update learning material."
    });
  }
};

// Delete learning material
const deleteMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await LearningMaterial.findById(materialId);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Learning material not found."
      });
    }

    const course = await Course.findById(material.course);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Associated course not found."
      });
    }

    const isOwner =
      course.instructor.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this material."
      });
    }

    await material.deleteOne();

    if (material.filePath) {
      removeUploadedFile(path.basename(material.filePath));
    }

    return res.status(200).json({
      success: true,
      message: "Learning material deleted successfully!"
    });

  } catch (error) {
    console.error("Delete Material Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete learning material."
    });
  }
};

module.exports = {
  createMaterial,
  getTopicMaterials,
  updateMaterial,
  deleteMaterial
};
