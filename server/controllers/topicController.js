
const Topic = require("../models/Topic");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Create a new topic
const createTopic = async (req, res) => {
  try {
    const {
      courseId,
      title,
      description,
      order,
      estimatedDuration,
      learningObjectives
    } = req.body;

    if (
      !courseId ||
      !title?.trim() ||
      !description?.trim() ||
      !Number.isInteger(order) ||
      order < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Course ID, title, description and valid topic order are required."
      });
    }

    if (
      estimatedDuration !== undefined &&
      (!Number.isInteger(estimatedDuration) || estimatedDuration < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Estimated duration must be a positive whole number."
      });
    }

    if (
      learningObjectives !== undefined &&
      (!Array.isArray(learningObjectives) ||
        !learningObjectives.every(
          item => typeof item === "string" && item.trim()
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Learning objectives must be an array of non-empty strings."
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
      course.instructor.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot manage topics for this course."
      });
    }

    const topic = await Topic.create({
      course: courseId,
      title: title.trim(),
      description: description.trim(),
      order,
      estimatedDuration,
      learningObjectives: learningObjectives?.map(item => item.trim()) || []
    });

    return res.status(201).json({
      success: true,
      message: "Topic created successfully!",
      topic
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A topic with this order already exists in this course."
      });
    }

    console.error("Create Topic Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create topic."
    });
  }
};

// Get topics belonging to a course
const getCourseTopics = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);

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
          message: "Enroll in this course to access its topics."
        });
      }
    }

    const filter = { course: courseId };

    if (!isOwner && !isAdmin) {
      filter.status = "published";
    }

    const topics = await Topic.find(filter).sort({ order: 1 });

    return res.status(200).json({
      success: true,
      count: topics.length,
      topics
    });

  } catch (error) {
    console.error("Get Topics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course topics."
    });
  }
};

// Update a topic
const updateTopic = async (req, res) => {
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
        message: "Associated course not found."
      });
    }

    const isOwner =
      course.instructor.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this topic."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "order",
      "estimatedDuration",
      "learningObjectives",
      "status"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        topic[field] = req.body[field];
      }
    }

    await topic.save();

    return res.status(200).json({
      success: true,
      message: "Topic updated successfully!",
      topic
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A topic with this order already exists in this course."
      });
    }

    console.error("Update Topic Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update topic."
    });
  }
};

// Delete a topic
const deleteTopic = async (req, res) => {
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
        message: "Associated course not found."
      });
    }

    const isOwner =
      course.instructor.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this topic."
      });
    }

    await topic.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Topic deleted successfully!"
    });

  } catch (error) {
    console.error("Delete Topic Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete topic."
    });
  }
};

module.exports = {
  createTopic,
  getCourseTopics,
  updateTopic,
  deleteTopic
};
