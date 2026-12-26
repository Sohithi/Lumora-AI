
const express = require("express");
const router = express.Router();

const {
  createMaterial,
  getTopicMaterials,
  updateMaterial,
  deleteMaterial
} = require("../controllers/learningMaterialController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

// Create learning material (supports PDF upload)
router.post(
  "/",
  protect,
  authorize("admin", "instructor"),
  upload.single("file"),
  createMaterial
);

// Get materials for a topic
router.get(
  "/topic/:topicId",
  protect,
  getTopicMaterials
);

// Update learning material
router.put(
  "/:materialId",
  protect,
  authorize("admin", "instructor"),
  updateMaterial
);

// Delete learning material
router.delete(
  "/:materialId",
  protect,
  authorize("admin", "instructor"),
  deleteMaterial
);

module.exports = router;
