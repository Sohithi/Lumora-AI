
const express = require("express");
const router = express.Router();

const {
  createTopic,
  getCourseTopics,
  updateTopic,
  deleteTopic
} = require("../controllers/topicController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Create a topic
router.post(
  "/",
  protect,
  authorize("admin", "instructor"),
  createTopic
);

// Get topics for a course
router.get(
  "/course/:courseId",
  protect,
  getCourseTopics
);

// Update a topic
router.put(
  "/:topicId",
  protect,
  authorize("admin", "instructor"),
  updateTopic
);

// Delete a topic
router.delete(
  "/:topicId",
  protect,
  authorize("admin", "instructor"),
  deleteTopic
);

module.exports = router;
