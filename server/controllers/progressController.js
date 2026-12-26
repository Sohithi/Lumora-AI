
const Enrollment = require("../models/Enrollment");
const LearningMaterial = require("../models/LearningMaterial");
const Topic = require("../models/Topic");
const Assessment = require("../models/Assessment");
const AssessmentAttempt = require("../models/AssessmentAttempt");

// Get student's complete academic dashboard
const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user._id;

    // 1. Get student's active and completed enrollments
    const enrollments = await Enrollment.find({
      student: studentId,
      status: { $in: ["active", "completed"] }
    })
      .populate("course", "title description category difficulty thumbnail")
      .sort({ enrolledAt: -1 });

    const validEnrollments = enrollments.filter(
      (enrollment) => enrollment.course
    );

    const courseIds = validEnrollments.map(
      (enrollment) => enrollment.course._id
    );

    // 2. Get published learning materials
    const materials = courseIds.length
      ? await LearningMaterial.find({
          course: { $in: courseIds },
          status: "published"
        }).select("_id course topic title type resourceUrl")
      : [];

    const materialCounts = {};

    materials.forEach((material) => {
      const courseId = material.course.toString();

      materialCounts[courseId] =
        (materialCounts[courseId] || 0) + 1;
    });

    const completedCourseCount = validEnrollments.filter(
      (enrollment) => enrollment.status === "completed"
    ).length;

    const courses = validEnrollments.map((enrollment) => {
      const courseId = enrollment.course._id.toString();

      const completedMaterials = enrollment.completedMaterials || [];

      const validCompletedCount = materials.filter(
        (material) =>
          material.course.toString() === courseId &&
          completedMaterials.some(
            (id) => id.toString() === material._id.toString()
          )
      ).length;

      const totalMaterials = materialCounts[courseId] || 0;

      const progress = totalMaterials > 0
        ? Math.round((validCompletedCount / totalMaterials) * 100)
        : 0;

      return {
        courseId,
        title: enrollment.course.title,
        description: enrollment.course.description,
        category: enrollment.course.category,
        difficulty: enrollment.course.difficulty,
        thumbnail: enrollment.course.thumbnail,
        enrollmentStatus: enrollment.status,
        progress,
        completedLessons: validCompletedCount,
        totalLessons: totalMaterials
      };
    });

    // 3. Get actual completed assessment attempts
    const attempts = await AssessmentAttempt.find({
      student: studentId,
      status: { $in: ["submitted", "expired"] }
    })
      .populate({
        path: "assessment",
        select: "title course topic totalMarks passingMarks",
        populate: {
          path: "topic",
          select: "title"
        }
      })
      .populate({
        path: "answers.question",
        select: "marks topic",
        populate: {
          path: "topic",
          select: "title"
        }
      })
      .sort({ submittedAt: -1 });

    // Only count attempts belonging to currently enrolled courses
    const enrolledCourseIds = new Set(
      courseIds.map((id) => id.toString())
    );

    const validAttempts = attempts.filter(
      (attempt) =>
        attempt.assessment &&
        enrolledCourseIds.has(
          attempt.assessment.course.toString()
        )
    );

    const completedAssessments = validAttempts.length;

    const averagePerformance = completedAssessments > 0
      ? Math.round(
          validAttempts.reduce(
            (total, attempt) => total + (attempt.percentage || 0),
            0
          ) / completedAssessments
        )
      : null;

    const passedAssessments = validAttempts.filter(
      (attempt) => attempt.passed
    ).length;

    // 4. Calculate topic-wise performance
    const topicStats = {};

    validAttempts.forEach((attempt) => {
      const assessmentTopic = attempt.assessment.topic;

      (attempt.answers || []).forEach((answer) => {
        const question = answer.question;

        if (!question) return;

        const topic = question.topic || assessmentTopic;

        if (!topic || !topic._id) return;

        const topicId = topic._id.toString();

        if (!topicStats[topicId]) {
          topicStats[topicId] = {
            topicId,
            topicName: topic.title,
            attemptedMarks: 0,
            earnedMarks: 0,
            questionsAttempted: 0
          };
        }

        const possibleMarks = Number(question.marks) || 0;
        const earnedMarks = Number(answer.marksAwarded) || 0;

        if (possibleMarks <= 0) return;

        topicStats[topicId].attemptedMarks += possibleMarks;
        topicStats[topicId].earnedMarks += earnedMarks;
        topicStats[topicId].questionsAttempted += 1;
      });
    });

    const topicPerformance = Object.values(topicStats).map((topic) => {
      const percentage = topic.attemptedMarks > 0
        ? Math.round(
            (topic.earnedMarks / topic.attemptedMarks) * 100
          )
        : 0;

      return {
        ...topic,
        percentage,
        status: percentage < 50 ? "weak" : "good"
      };
    }).sort((a, b) => a.percentage - b.percentage);

    // 5. Find weak topics and recommend relevant published materials
    const weakTopics = topicPerformance.filter(
      (topic) => topic.percentage < 50
    );

    const weakTopicIds = weakTopics.map(
      (topic) => topic.topicId
    );

    const recommendations = weakTopicIds.length
      ? await LearningMaterial.find({
          topic: { $in: weakTopicIds },
          course: { $in: courseIds },
          status: "published"
        })
          .select("_id title description type resourceUrl course topic")
          .populate("course", "title")
          .populate("topic", "title")
          .limit(10)
      : [];

    // 6. Get upcoming published assessments in enrolled courses
    const now = new Date();

    const upcomingAssessments = courseIds.length
      ? await Assessment.find({
          course: { $in: courseIds },
          status: "published",
          $and: [
            {
              $or: [
                { availableFrom: null },
                { availableFrom: { $lte: now } }
              ]
            },
            {
              $or: [
                { availableUntil: null },
                { availableUntil: { $gte: now } }
              ]
            }
          ]
        })
          .select("title description course availableFrom availableUntil durationMinutes")
          .populate("course", "title")
          .sort({ availableUntil: 1 })
          .limit(5)
      : [];

    // 7. Calculate assessment activity streak using real submission dates
    const activityDates = [
      ...new Set(
        validAttempts
          .filter((attempt) => attempt.submittedAt)
          .map((attempt) =>
            new Date(attempt.submittedAt).toISOString().slice(0, 10)
          )
      )
    ].sort().reverse();

    let learningStreakDays = 0;

    if (activityDates.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayString = today.toISOString().slice(0, 10);

      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const yesterdayString = yesterday.toISOString().slice(0, 10);

      if (
        activityDates[0] === todayString ||
        activityDates[0] === yesterdayString
      ) {
        let expectedDate = new Date(`${activityDates[0]}T00:00:00.000Z`);

        for (const date of activityDates) {
          const expectedString = expectedDate.toISOString().slice(0, 10);

          if (date !== expectedString) break;

          learningStreakDays++;
          expectedDate.setUTCDate(expectedDate.getUTCDate() - 1);
        }
      }
    }

    // 8. Return actual dashboard data
    return res.status(200).json({
      success: true,

      statistics: {
        enrolledCourses: validEnrollments.length,
        completedCourses: completedCourseCount,
        completedAssessments,
        passedAssessments,
        averagePerformance,
        learningStreakDays
      },

      courses,

      assessmentPerformance: {
        totalAttempts: completedAssessments,
        averagePerformance,
        passedAssessments
      },

      topicPerformance,

      weakTopics,

      recommendations,

      upcomingAssessments
    });

  } catch (error) {
    console.error("Get student dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student dashboard data."
    });
  }
};


// Get student's course progress
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
      status: { $in: ["active", "completed"] }
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Active course enrollment not found."
      });
    }

    const topics = await Topic.find({
      course: courseId,
      status: "published"
    }).select("_id");

    const topicIds = topics.map((topic) => topic._id);

    const totalLessons = await LearningMaterial.countDocuments({
      course: courseId,
      topic: { $in: topicIds },
      status: "published"
    });

    const completedLessons = await LearningMaterial.find({
      _id: { $in: enrollment.completedMaterials },
      course: courseId,
      topic: { $in: topicIds },
      status: "published"
    }).select("_id");

    const completedIds = completedLessons.map(
      (lesson) => lesson._id.toString()
    );

    const progress = totalLessons > 0
      ? Math.round((completedIds.length / totalLessons) * 100)
      : 0;

    res.status(200).json({
      success: true,
      progress,
      completedMaterials: completedIds,
      completedLessons: completedIds.length,
      totalLessons,
      enrollmentStatus: enrollment.status
    });

  } catch (error) {
    console.error("Get course progress error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch course progress."
    });
  }
};


// Complete a lesson
const completeMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await LearningMaterial.findOne({
      _id: materialId,
      status: "published"
    });

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Published learning material not found."
      });
    }

    const topic = await Topic.findOne({
      _id: material.topic,
      status: "published",
      course: material.course
    });

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: "Published topic not found."
      });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: material.course,
      status: { $in: ["active", "completed"] }
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course."
      });
    }

    const alreadyCompleted = enrollment.completedMaterials.some(
      (id) => id.toString() === materialId
    );

    if (!alreadyCompleted) {
      enrollment.completedMaterials.push(material._id);
    }

    const topics = await Topic.find({
      course: material.course,
      status: "published"
    }).select("_id");

    const topicIds = topics.map((item) => item._id);

    const totalLessons = await LearningMaterial.countDocuments({
      course: material.course,
      topic: { $in: topicIds },
      status: "published"
    });

    const completedLessons = await LearningMaterial.countDocuments({
      _id: { $in: enrollment.completedMaterials },
      course: material.course,
      topic: { $in: topicIds },
      status: "published"
    });

    enrollment.progress = totalLessons > 0
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

    if (totalLessons > 0 && completedLessons === totalLessons) {
      enrollment.status = "completed";
      enrollment.completedAt = enrollment.completedAt || new Date();
    } else {
      enrollment.status = "active";
      enrollment.completedAt = null;
    }

    await enrollment.save();

    res.status(200).json({
      success: true,
      message: alreadyCompleted
        ? "Lesson was already completed."
        : "Lesson completed successfully!",
      progress: enrollment.progress,
      completedLessons,
      totalLessons,
      enrollmentStatus: enrollment.status
    });

  } catch (error) {
    console.error("Complete material error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to complete the lesson."
    });
  }
};

module.exports = {
  getStudentDashboard,
  getCourseProgress,
  completeMaterial
};
