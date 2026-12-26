
const Assessment = require("../models/Assessment");
const Question = require("../models/Question");
const Enrollment = require("../models/Enrollment");
const Topic = require("../models/Topic");

const {
  generateQuestions
} = require("../services/geminiService");

// ==========================================
// CREATE A QUESTION MANUALLY
// ==========================================
const createQuestion = async (req, res) => {
  try {
    const {
      assessmentId,
      questionText,
      options,
      correctOption,
      marks,
      explanation,
      difficulty,
      topic
    } = req.body;

    if (
      !assessmentId ||
      typeof questionText !== "string" ||
      !questionText.trim() ||
      !Array.isArray(options) ||
      !Number.isInteger(correctOption) ||
      !Number.isFinite(marks)
    ) {
      return res.status(400).json({
        success: false,
        message: "Required question details are missing or invalid."
      });
    }

    if (options.length < 2 || options.length > 6) {
      return res.status(400).json({
        success: false,
        message: "Provide between 2 and 6 options."
      });
    }

    if (
      options.some(
        (option) =>
          !option ||
          typeof option.text !== "string" ||
          !option.text.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Every option must contain valid text."
      });
    }

    if (
      correctOption < 0 ||
      correctOption >= options.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid correct option."
      });
    }

    if (marks <= 0) {
      return res.status(400).json({
        success: false,
        message: "Marks must be greater than zero."
      });
    }

    const assessment = await Assessment.findById(assessmentId);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found."
      });
    }

    if (
      req.user.role !== "admin" &&
      assessment.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot add questions to this assessment."
      });
    }

    if (assessment.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Questions can only be added to draft assessments."
      });
    }

    const question = await Question.create({
      assessment: assessmentId,
      questionText: questionText.trim(),
      options,
      correctOption,
      marks,
      explanation,
      difficulty,
      topic: topic || null,
      approvalStatus: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Question created and submitted for approval.",
      question
    });

  } catch (error) {
    console.error("Create question error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create question."
    });
  }
};


// ==========================================
// GENERATE QUESTIONS USING GEMINI AI
// ==========================================
const generateAIQuestions = async (req, res) => {
  try {
    const {
      assessmentId,
      topicId,
      numberOfQuestions,
      difficulty
    } = req.body;

    // Validate request
    if (
      !assessmentId ||
      !topicId ||
      !Number.isInteger(numberOfQuestions) ||
      !["Easy", "Medium", "Hard"].includes(difficulty)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid assessment, topic, question count and difficulty."
      });
    }

    if (numberOfQuestions < 1 || numberOfQuestions > 20) {
      return res.status(400).json({
        success: false,
        message: "Generate between 1 and 20 questions at a time."
      });
    }

    // Find assessment
    const assessment = await Assessment.findById(assessmentId);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found."
      });
    }

    // Check ownership
    if (
      req.user.role !== "admin" &&
      assessment.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot generate questions for this assessment."
      });
    }

    // Only draft assessments can receive questions
    if (assessment.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "AI questions can only be generated for draft assessments."
      });
    }

    // Find topic
    const selectedTopic = await Topic.findById(topicId);

    if (!selectedTopic) {
      return res.status(404).json({
        success: false,
        message: "Topic not found."
      });
    }

    // Ensure topic belongs to the assessment course
    if (
      selectedTopic.course.toString() !==
      assessment.course.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "Selected topic does not belong to this assessment's course."
      });
    }

    // Generate questions using Gemini
    const generatedQuestions = await generateQuestions({
      topic: selectedTopic.title,
      numberOfQuestions,
      difficulty
    });

    if (
      !Array.isArray(generatedQuestions) ||
      generatedQuestions.length !== numberOfQuestions
    ) {
      throw new Error("Gemini returned an unexpected number of questions.");
    }

    // Validate and prepare generated questions
    const questionsToSave = generatedQuestions.map((item) => {
      if (
        typeof item.questionText !== "string" ||
        !item.questionText.trim() ||
        !Array.isArray(item.options) ||
        item.options.length !== 4 ||
        item.options.some(
          (option) =>
            !option ||
            typeof option.text !== "string" ||
            !option.text.trim()
        ) ||
        !Number.isInteger(item.correctOption) ||
        item.correctOption < 0 ||
        item.correctOption >= item.options.length
      ) {
        throw new Error("Gemini generated an invalid question format.");
      }

      return {
        assessment: assessment._id,
        questionText: item.questionText.trim(),
        questionType: "mcq",
        options: item.options.map((option) => ({
          text: option.text.trim()
        })),
        correctOption: item.correctOption,
        marks: 1,
        explanation:
          typeof item.explanation === "string"
            ? item.explanation.trim().slice(0, 1000)
            : "",
        difficulty,
        topic: selectedTopic._id,
        approvalStatus: "pending"
      };
    });

    // Save generated questions as pending
    const savedQuestions = await Question.insertMany(
      questionsToSave
    );

    return res.status(201).json({
      success: true,
      message: `${savedQuestions.length} AI-generated questions created and submitted for admin approval.`,
      count: savedQuestions.length,
      questions: savedQuestions
    });

  } catch (error) {
    console.error("Generate AI questions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate AI questions. Please try again."
    });
  }
};


// ==========================================
// GET QUESTIONS FOR AN ASSESSMENT
// ==========================================
const getAssessmentQuestions = async (req, res) => {
  try {
    const { assessmentId } = req.params;

    const assessment = await Assessment.findById(assessmentId);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found."
      });
    }

    const isOwner =
      req.user.role === "admin" ||
      assessment.instructor.toString() === req.user._id.toString();

    if (!isOwner) {
      if (assessment.status !== "published") {
        return res.status(404).json({
          success: false,
          message: "Assessment not found."
        });
      }

      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: assessment.course,
        status: { $in: ["active", "completed"] }
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: "You are not enrolled in this course."
        });
      }
    }

    const filter = {
      assessment: assessmentId
    };

    if (!isOwner) {
      filter.approvalStatus = "approved";
    }

    let query = Question.find(filter).sort({ createdAt: 1 });

    // Never expose correct answers to students
    if (!isOwner) {
      query = query.select(
        "-correctOption -explanation -approvalStatus -__v"
      );
    }

    const questions = await query;

    return res.status(200).json({
      success: true,
      count: questions.length,
      questions
    });

  } catch (error) {
    console.error("Get questions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch questions."
    });
  }
};


// ==========================================
// APPROVE A QUESTION
// ==========================================
const approveQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found."
      });
    }

    const assessment = await Assessment.findById(
      question.assessment
    );

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found."
      });
    }

    if (
      req.user.role !== "admin" &&
      assessment.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot approve this question."
      });
    }

    if (assessment.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft assessment questions can be approved."
      });
    }

    if (question.approvalStatus === "approved") {
      return res.status(400).json({
        success: false,
        message: "Question is already approved."
      });
    }

    question.approvalStatus = "approved";
    await question.save();

    // Recalculate total marks using approved questions
    const approvedQuestions = await Question.find({
      assessment: assessment._id,
      approvalStatus: "approved"
    });

    assessment.totalMarks = approvedQuestions.reduce(
      (total, item) => total + item.marks,
      0
    );

    await assessment.save();

    return res.status(200).json({
      success: true,
      message: "Question approved successfully!",
      totalMarks: assessment.totalMarks,
      question
    });

  } catch (error) {
    console.error("Approve question error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve question."
    });
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================
module.exports = {
  createQuestion,
  generateAIQuestions,
  getAssessmentQuestions,
  approveQuestion
};
