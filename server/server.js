
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const courseRoutes = require("./routes/courseRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const topicRoutes = require("./routes/topicRoutes");
const learningMaterialRoutes = require("./routes/learningMaterialRoutes");
const progressRoutes = require("./routes/progressRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");
const questionRoutes = require("./routes/questionRoutes");
const assessmentAttemptRoutes = require("./routes/assessmentAttemptRoutes");
const assessmentResultRoutes = require("./routes/assessmentResultRoutes");
const assessmentAnalyticsRoutes = require("./routes/assessmentAnalyticsRoutes");

const app = express();

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

app.use(helmet());

// Allow local and deployed frontend URLs
const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. server-side tools)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    }
  })
);

app.use(express.json({ limit: "10kb" }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/learning-materials", learningMaterialRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/attempts", assessmentAttemptRoutes);
app.use("/api/assessment-results", assessmentResultRoutes);
app.use("/api/assessment-analytics", assessmentAnalyticsRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Lumora AI Backend is Running!"
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Lumora server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
