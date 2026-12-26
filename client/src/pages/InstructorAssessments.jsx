
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  Plus,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Send,
  RefreshCw,
  HelpCircle,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const initialAssessment = {
  courseId: "",
  topicId: "",
  title: "",
  description: "",
  instructions: "",
  durationMinutes: 30,
  passingMarks: 0,
  maxAttempts: 1
};

const initialQuestion = {
  questionText: "",
  options: ["", "", "", ""],
  correctOption: 0,
  marks: 1,
  difficulty: "Medium",
  explanation: ""
};

const initialAIForm = {
  topicId: "",
  numberOfQuestions: 5,
  difficulty: "Easy"
};

const inputClass =
  "w-full bg-white border border-[#e9e6f2] text-[#25213b] rounded-xl p-3 outline-none focus:border-[#987ce8] focus:ring-2 focus:ring-[#987ce8]/15 placeholder:text-[#a19caf]";

const labelClass = "block text-sm font-medium text-[#514b68] mb-2";

const buttonPrimary =
  "flex items-center justify-center gap-2 bg-[#7656d6] hover:bg-[#6040bd] text-white px-5 py-3 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed";

const buttonSecondary =
  "bg-[#f0edf8] hover:bg-[#e8e2f6] text-[#514b68] px-5 py-3 rounded-xl font-medium transition disabled:opacity-50";

function InstructorAssessments() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [assessmentForm, setAssessmentForm] = useState(initialAssessment);
  const [questionForm, setQuestionForm] = useState(initialQuestion);
  const [aiForm, setAIForm] = useState(initialAIForm);

  const [loading, setLoading] = useState(true);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [savingAssessment, setSavingAssessment] = useState(false);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [deletingAssessment, setDeletingAssessment] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState(null);

  const [showAssessmentForm, setShowAssessmentForm] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [showAIForm, setShowAIForm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [courseResponse, assessmentResponse] = await Promise.all([
        API.get("/courses"),
        API.get("/assessments/instructor/my")
      ]);

      setCourses(courseResponse.data.courses || []);
      setAssessments(assessmentResponse.data.assessments || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load instructor data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const loadTopics = async (courseId) => {
    if (!courseId) {
      setTopics([]);
      return;
    }

    try {
      setTopicsLoading(true);
      const response = await API.get(`/topics/course/${courseId}`);
      setTopics(response.data.topics || []);
    } catch (err) {
      setTopics([]);
      setError(
        err.response?.data?.message || "Unable to load course topics."
      );
    } finally {
      setTopicsLoading(false);
    }
  };

  const loadQuestions = async (assessmentId) => {
    try {
      setQuestionsLoading(true);
      const response = await API.get(
        `/questions/assessment/${assessmentId}`
      );
      setQuestions(response.data.questions || []);
    } catch (err) {
      setQuestions([]);
      setError(
        err.response?.data?.message || "Unable to load questions."
      );
    } finally {
      setQuestionsLoading(false);
    }
  };

  const handleCourseChange = async (courseId) => {
    setAssessmentForm((previous) => ({
      ...previous,
      courseId,
      topicId: ""
    }));

    await loadTopics(courseId);
  };

  const handleCreateAssessment = async (event) => {
    event.preventDefault();

    try {
      setSavingAssessment(true);
      setError("");
      setSuccess("");

      const payload = {
        ...assessmentForm,
        topicId: assessmentForm.topicId || null,
        durationMinutes: Number(assessmentForm.durationMinutes),
        passingMarks: Number(assessmentForm.passingMarks),
        maxAttempts: Number(assessmentForm.maxAttempts)
      };

      const response = await API.post("/assessments", payload);
      const newAssessment = response.data.assessment;

      setSuccess("Assessment created successfully!");
      setShowAssessmentForm(false);
      setAssessmentForm(initialAssessment);

      await loadInitialData();

      if (newAssessment?._id) {
        await openAssessment(newAssessment);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create assessment."
      );
    } finally {
      setSavingAssessment(false);
    }
  };

  const openAssessment = async (assessment) => {
    setSelectedAssessment(assessment);
    setShowQuestionForm(false);
    setShowAIForm(false);
    setQuestions([]);
    setTopics([]);
    setError("");
    setSuccess("");

    setAIForm({
      ...initialAIForm,
      topicId: assessment.topic?._id || assessment.topic || ""
    });

    const courseId = assessment.course?._id || assessment.course;

    if (courseId) {
      await loadTopics(courseId);
    }

    await loadQuestions(assessment._id);
  };

  const handleOptionChange = (index, value) => {
    setQuestionForm((previous) => {
      const updatedOptions = [...previous.options];
      updatedOptions[index] = value;

      return {
        ...previous,
        options: updatedOptions
      };
    });
  };

  const addOption = () => {
    if (questionForm.options.length >= 6) return;

    setQuestionForm((previous) => ({
      ...previous,
      options: [...previous.options, ""]
    }));
  };

  const removeOption = (index) => {
    if (questionForm.options.length <= 2) return;

    setQuestionForm((previous) => ({
      ...previous,
      options: previous.options.filter((_, i) => i !== index),
      correctOption:
        previous.correctOption === index
          ? 0
          : previous.correctOption > index
            ? previous.correctOption - 1
            : previous.correctOption
    }));
  };

  const handleCreateQuestion = async (event) => {
    event.preventDefault();

    if (!selectedAssessment) return;

    try {
      setSavingQuestion(true);
      setError("");
      setSuccess("");

      const payload = {
        assessmentId: selectedAssessment._id,
        questionText: questionForm.questionText.trim(),
        options: questionForm.options.map((text) => ({
          text: text.trim()
        })),
        correctOption: Number(questionForm.correctOption),
        marks: Number(questionForm.marks),
        difficulty: questionForm.difficulty,
        explanation: questionForm.explanation.trim()
      };

      await API.post("/questions", payload);

      setSuccess("Question added! It is waiting for admin approval.");
      setQuestionForm(initialQuestion);
      setShowQuestionForm(false);

      await loadQuestions(selectedAssessment._id);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to add question."
      );
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleGenerateAIQuestions = async (event) => {
    event.preventDefault();

    if (!selectedAssessment) return;

    if (selectedAssessment.status !== "draft") {
      setError("AI questions can only be generated for draft assessments.");
      return;
    }

    if (!aiForm.topicId) {
      setError("Please select a topic.");
      return;
    }

    try {
      setGeneratingAI(true);
      setError("");
      setSuccess("");

      const payload = {
        assessmentId: selectedAssessment._id,
        topicId: aiForm.topicId,
        numberOfQuestions: Number(aiForm.numberOfQuestions),
        difficulty: aiForm.difficulty
      };

      const response = await API.post(
        "/questions/generate-ai",
        payload
      );

      setSuccess(
        response.data.message ||
          `${response.data.count} AI-generated questions created successfully!`
      );

      setShowAIForm(false);
      await loadQuestions(selectedAssessment._id);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate AI questions. Please try again."
      );
    } finally {
      setGeneratingAI(false);
    }
  };

  const handlePublish = async () => {
    if (!selectedAssessment) return;

    const confirmed = window.confirm(
      "Are you sure you want to publish this assessment?"
    );

    if (!confirmed) return;

    try {
      setPublishing(true);
      setError("");
      setSuccess("");

      await API.patch(
        `/assessments/${selectedAssessment._id}/publish`
      );

      setSuccess("Assessment published successfully!");

      const updatedAssessment = {
        ...selectedAssessment,
        status: "published"
      };

      setSelectedAssessment(updatedAssessment);
      await loadInitialData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to publish. Check whether questions are approved."
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteAssessment = async () => {
    if (!assessmentToDelete) return;

    try {
      setDeletingAssessment(true);
      setError("");
      setSuccess("");

      const assessmentId = assessmentToDelete._id;
      const assessmentTitle = assessmentToDelete.title;

      const response = await API.delete(
        `/assessments/${assessmentId}`
      );

      setAssessments((previous) =>
        previous.filter((assessment) => assessment._id !== assessmentId)
      );

      if (selectedAssessment?._id === assessmentId) {
        setSelectedAssessment(null);
        setQuestions([]);
        setTopics([]);
        setShowQuestionForm(false);
        setShowAIForm(false);
      }

      setAssessmentToDelete(null);

      setSuccess(
        response.data.message ||
          `"${assessmentTitle}" deleted successfully.`
      );

      await loadInitialData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete assessment."
      );
    } finally {
      setDeletingAssessment(false);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "published" || status === "approved") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }

    if (status === "rejected") {
      return "bg-red-50 text-red-700 border-red-200";
    }

    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f6fc] text-[#25213b] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#7656d6]" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f6fc] text-[#25213b] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 text-[#77738c] hover:text-[#6040bd] mb-4 transition"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1 className="text-3xl font-bold text-[#25213b]">
              Assessment Management
            </h1>

            <p className="text-[#77738c] mt-2">
              Create assessments, add questions and manage publication.
            </p>
          </div>

          <button
            onClick={() => {
              setShowAssessmentForm(!showAssessmentForm);
              setSelectedAssessment(null);
              setError("");
              setSuccess("");
            }}
            className={buttonPrimary}
          >
            <Plus size={19} />
            Create Assessment
          </button>
        </header>

        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
            <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
            <p>{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#e9e6f2] rounded-2xl p-5 shadow-sm">
            <ClipboardList className="text-[#7656d6] mb-3" />
            <p className="text-[#77738c] text-sm">Total Assessments</p>
            <p className="text-3xl font-bold mt-1 text-[#25213b]">
              {assessments.length}
            </p>
          </div>

          <div className="bg-white border border-[#e9e6f2] rounded-2xl p-5 shadow-sm">
            <CheckCircle2 className="text-emerald-600 mb-3" />
            <p className="text-[#77738c] text-sm">Published</p>
            <p className="text-3xl font-bold mt-1 text-[#25213b]">
              {assessments.filter((a) => a.status === "published").length}
            </p>
          </div>

          <div className="bg-white border border-[#e9e6f2] rounded-2xl p-5 shadow-sm">
            <Clock className="text-amber-600 mb-3" />
            <p className="text-[#77738c] text-sm">Drafts</p>
            <p className="text-3xl font-bold mt-1 text-[#25213b]">
              {assessments.filter((a) => a.status === "draft").length}
            </p>
          </div>
        </div>

        {showAssessmentForm && (
          <section className="bg-white border border-[#e9e6f2] rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-6 text-[#25213b]">
              Create New Assessment
            </h2>

            <form onSubmit={handleCreateAssessment} className="space-y-5">
              <div>
                <label className={labelClass}>Select Course *</label>
                <select
                  required
                  value={assessmentForm.courseId}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Choose a course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Select Topic (Optional)</label>
                <select
                  value={assessmentForm.topicId}
                  onChange={(e) =>
                    setAssessmentForm({
                      ...assessmentForm,
                      topicId: e.target.value
                    })
                  }
                  disabled={!assessmentForm.courseId || topicsLoading}
                  className={`${inputClass} disabled:opacity-50`}
                >
                  <option value="">
                    {topicsLoading ? "Loading topics..." : "Select a topic"}
                  </option>
                  {topics.map((topic) => (
                    <option key={topic._id} value={topic._id}>
                      {topic.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Assessment Title *</label>
                <input
                  required
                  minLength={3}
                  maxLength={150}
                  value={assessmentForm.title}
                  onChange={(e) =>
                    setAssessmentForm({
                      ...assessmentForm,
                      title: e.target.value
                    })
                  }
                  placeholder="Example: JavaScript Fundamentals Test"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  value={assessmentForm.description}
                  onChange={(e) =>
                    setAssessmentForm({
                      ...assessmentForm,
                      description: e.target.value
                    })
                  }
                  placeholder="Describe what this assessment covers..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Instructions</label>
                <textarea
                  rows={2}
                  value={assessmentForm.instructions}
                  onChange={(e) =>
                    setAssessmentForm({
                      ...assessmentForm,
                      instructions: e.target.value
                    })
                  }
                  placeholder="Instructions for students..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Duration (minutes) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="180"
                    value={assessmentForm.durationMinutes}
                    onChange={(e) =>
                      setAssessmentForm({
                        ...assessmentForm,
                        durationMinutes: e.target.value
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Passing Marks</label>
                  <input
                    type="number"
                    min="0"
                    value={assessmentForm.passingMarks}
                    onChange={(e) =>
                      setAssessmentForm({
                        ...assessmentForm,
                        passingMarks: e.target.value
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Maximum Attempts</label>
                  <input
                    type="number"
                    min="1"
                    value={assessmentForm.maxAttempts}
                    onChange={(e) =>
                      setAssessmentForm({
                        ...assessmentForm,
                        maxAttempts: e.target.value
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={savingAssessment}
                  className={buttonPrimary}
                >
                  {savingAssessment && (
                    <Loader2 className="animate-spin" size={18} />
                  )}
                  Create Assessment
                </button>

                <button
                  type="button"
                  onClick={() => setShowAssessmentForm(false)}
                  className={buttonSecondary}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          <section className="lg:col-span-2 bg-white border border-[#e9e6f2] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#25213b]">
                Your Assessments
              </h2>
              <button
                onClick={loadInitialData}
                className="text-[#77738c] hover:text-[#7656d6] p-2 rounded-lg hover:bg-[#f3efff]"
                title="Refresh"
              >
                <RefreshCw size={18} />
              </button>
            </div>

            {assessments.length === 0 ? (
              <div className="text-center py-12">
                <ClipboardList
                  size={40}
                  className="mx-auto text-[#b0a9c5] mb-3"
                />
                <p className="text-[#514b68] font-medium">
                  No assessments yet
                </p>
                <p className="text-sm text-[#77738c] mt-1">
                  Create your first assessment to get started.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {assessments.map((assessment) => (
                  <div
                    key={assessment._id}
                    className={`flex items-stretch gap-2 p-2 rounded-xl border transition ${
                      selectedAssessment?._id === assessment._id
                        ? "border-[#987ce8] bg-[#f3efff]"
                        : "border-[#e9e6f2] bg-[#fcfbff] hover:border-[#c7b8ee]"
                    }`}
                  >
                    <button
                      onClick={() => openAssessment(assessment)}
                      className="flex-1 min-w-0 text-left p-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#25213b] break-words">
                            {assessment.title}
                          </p>
                          <p className="text-xs text-[#77738c] mt-2">
                            {assessment.course?.title || "Course"}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-xs px-2 py-1 rounded-full border ${getStatusStyle(
                            assessment.status
                          )}`}
                        >
                          {assessment.status || "draft"}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAssessmentToDelete(assessment);
                        setError("");
                        setSuccess("");
                      }}
                      disabled={deletingAssessment}
                      title="Delete assessment"
                      className="self-center shrink-0 p-3 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-3 bg-white border border-[#e9e6f2] rounded-2xl p-5 shadow-sm">
            {!selectedAssessment ? (
              <div className="min-h-72 flex flex-col items-center justify-center text-center">
                <BookOpen size={42} className="text-[#b0a9c5] mb-4" />
                <h2 className="text-lg font-semibold text-[#25213b]">
                  Select an assessment
                </h2>
                <p className="text-sm text-[#77738c] mt-2">
                  Choose an assessment to manage its questions.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#25213b]">
                      {selectedAssessment.title}
                    </h2>
                    <p className="text-sm text-[#77738c] mt-2">
                      Manage assessment questions
                    </p>
                  </div>

                  <span
                    className={`self-start text-xs px-3 py-1.5 rounded-full border ${getStatusStyle(
                      selectedAssessment.status
                    )}`}
                  >
                    {selectedAssessment.status || "draft"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-[#f7f6fc] border border-[#eeeaf6] rounded-xl p-3">
                    <p className="text-xs text-[#77738c]">Duration</p>
                    <p className="font-semibold mt-1 text-[#25213b]">
                      {selectedAssessment.durationMinutes} minutes
                    </p>
                  </div>
                  <div className="bg-[#f7f6fc] border border-[#eeeaf6] rounded-xl p-3">
                    <p className="text-xs text-[#77738c]">Questions</p>
                    <p className="font-semibold mt-1 text-[#25213b]">
                      {questions.length}
                    </p>
                  </div>
                </div>

                {selectedAssessment.status === "draft" && (
                  <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <button
                      onClick={() => {
                        setShowQuestionForm(!showQuestionForm);
                        setShowAIForm(false);
                        setError("");
                        setSuccess("");
                      }}
                      className={buttonPrimary}
                    >
                      <Plus size={18} />
                      Add Question
                    </button>

                    <button
                      onClick={() => {
                        setShowAIForm(!showAIForm);
                        setShowQuestionForm(false);
                        setError("");
                        setSuccess("");
                      }}
                      className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#987ce8] to-[#7656d6] hover:from-[#8869df] hover:to-[#6040bd] text-white px-4 py-3 rounded-xl font-semibold transition"
                    >
                      <Sparkles size={18} />
                      Generate AI Questions
                    </button>
                  </div>
                )}

                {selectedAssessment.status === "published" && (
                  <div className="mb-6 p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-sm">
                    This assessment is published. AI question generation is available only for draft assessments.
                  </div>
                )}

                {showAIForm && selectedAssessment.status === "draft" && (
                  <form
                    onSubmit={handleGenerateAIQuestions}
                    className="bg-[#faf9ff] border border-[#dcd1f5] rounded-xl p-5 mb-6 space-y-5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-[#eee9ff] p-3 rounded-xl">
                        <Sparkles className="text-[#7656d6]" size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-[#25213b]">
                          Generate Questions with AI
                        </h3>
                        <p className="text-sm text-[#77738c]">
                          Powered by Google Gemini AI
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Select Topic *</label>
                      <select
                        required
                        value={aiForm.topicId}
                        onChange={(e) =>
                          setAIForm({
                            ...aiForm,
                            topicId: e.target.value
                          })
                        }
                        disabled={topicsLoading}
                        className={`${inputClass} disabled:opacity-50`}
                      >
                        <option value="">
                          {topicsLoading ? "Loading topics..." : "Choose a topic"}
                        </option>
                        {topics.map((topic) => (
                          <option key={topic._id} value={topic._id}>
                            {topic.title}
                          </option>
                        ))}
                      </select>

                      {!topicsLoading && topics.length === 0 && (
                        <p className="text-xs text-amber-700 mt-2">
                          No topics found for this course. Please create a topic first.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>
                        Number of Questions *
                      </label>
                      <select
                        required
                        value={aiForm.numberOfQuestions}
                        onChange={(e) =>
                          setAIForm({
                            ...aiForm,
                            numberOfQuestions: Number(e.target.value)
                          })
                        }
                        className={inputClass}
                      >
                        {[1, 2, 3, 5, 10, 15, 20].map((number) => (
                          <option key={number} value={number}>
                            {number} Questions
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Difficulty *</label>
                      <select
                        value={aiForm.difficulty}
                        onChange={(e) =>
                          setAIForm({
                            ...aiForm,
                            difficulty: e.target.value
                          })
                        }
                        className={inputClass}
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>

                    <div className="p-3 rounded-lg bg-[#eee9ff] border border-[#dcd1f5]">
                      <p className="text-sm text-[#6040bd]">
                        Generated questions will automatically be saved and submitted for admin approval.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={
                          generatingAI ||
                          topicsLoading ||
                          topics.length === 0 ||
                          !aiForm.topicId
                        }
                        className={buttonPrimary}
                      >
                        {generatingAI ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Sparkles size={18} />
                        )}
                        {generatingAI ? "Generating..." : "Generate Questions"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowAIForm(false)}
                        disabled={generatingAI}
                        className={buttonSecondary}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {showQuestionForm && selectedAssessment.status === "draft" && (
                  <form
                    onSubmit={handleCreateQuestion}
                    className="bg-[#faf9ff] border border-[#e9e6f2] rounded-xl p-4 mb-6 space-y-4"
                  >
                    <h3 className="font-bold text-[#25213b]">
                      Create MCQ Question
                    </h3>

                    <div>
                      <label className={labelClass}>Question *</label>
                      <textarea
                        required
                        rows={3}
                        value={questionForm.questionText}
                        onChange={(e) =>
                          setQuestionForm({
                            ...questionForm,
                            questionText: e.target.value
                          })
                        }
                        placeholder="Enter your question..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Options * (Select the correct answer)
                      </label>

                      <div className="space-y-3">
                        {questionForm.options.map((option, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="correctOption"
                              checked={
                                Number(questionForm.correctOption) === index
                              }
                              onChange={() =>
                                setQuestionForm({
                                  ...questionForm,
                                  correctOption: index
                                })
                              }
                              className="accent-[#7656d6]"
                              title="Mark as correct answer"
                            />

                            <input
                              required
                              value={option}
                              onChange={(e) =>
                                handleOptionChange(index, e.target.value)
                              }
                              placeholder={`Option ${index + 1}`}
                              className={`${inputClass} flex-1 min-w-0`}
                            />

                            {questionForm.options.length > 2 && (
                              <button
                                type="button"
                                onClick={() => removeOption(index)}
                                className="text-red-500 hover:text-red-700 px-2"
                              >
                                <X size={18} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      {questionForm.options.length < 6 && (
                        <button
                          type="button"
                          onClick={addOption}
                          className="text-[#7656d6] hover:text-[#6040bd] text-sm mt-3 font-medium"
                        >
                          + Add another option
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Marks *</label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={questionForm.marks}
                          onChange={(e) =>
                            setQuestionForm({
                              ...questionForm,
                              marks: e.target.value
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Difficulty</label>
                        <select
                          value={questionForm.difficulty}
                          onChange={(e) =>
                            setQuestionForm({
                              ...questionForm,
                              difficulty: e.target.value
                            })
                          }
                          className={inputClass}
                        >
                          <option>Easy</option>
                          <option>Medium</option>
                          <option>Hard</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Explanation (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={questionForm.explanation}
                        onChange={(e) =>
                          setQuestionForm({
                            ...questionForm,
                            explanation: e.target.value
                          })
                        }
                        placeholder="Explain the correct answer..."
                        className={inputClass}
                      />
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={savingQuestion}
                        className={buttonPrimary}
                      >
                        {savingQuestion && (
                          <Loader2 size={17} className="animate-spin" />
                        )}
                        Add Question
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowQuestionForm(false)}
                        className={buttonSecondary}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-[#25213b]">
                      Assessment Questions
                    </h3>
                    <span className="text-xs text-[#77738c]">
                      {questions.length} total
                    </span>
                  </div>

                  {questionsLoading ? (
                    <div className="py-8 flex justify-center">
                      <Loader2 className="animate-spin text-[#7656d6]" />
                    </div>
                  ) : questions.length === 0 ? (
                    <div className="text-center py-8 bg-[#f7f6fc] rounded-xl">
                      <HelpCircle
                        className="mx-auto text-[#b0a9c5] mb-2"
                        size={30}
                      />
                      <p className="text-[#77738c]">
                        No questions added yet.
                      </p>
                    </div>
                  ) : (
                    questions.map((question, index) => (
                      <div
                        key={question._id}
                        className="bg-[#fcfbff] border border-[#e9e6f2] rounded-xl p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-medium text-[#25213b]">
                            {index + 1}. {question.questionText}
                          </p>

                          <span
                            className={`shrink-0 text-xs px-2 py-1 rounded-full border ${getStatusStyle(
                              question.approvalStatus
                            )}`}
                          >
                            {question.approvalStatus || "pending"}
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(question.options || []).map(
                            (option, optionIndex) => (
                              <p
                                key={optionIndex}
                                className="text-sm text-[#77738c]"
                              >
                                {String.fromCharCode(65 + optionIndex)}.{" "}
                                {option.text || option}
                              </p>
                            )
                          )}
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs text-[#77738c] mt-3">
                          <span>{question.marks} marks</span>
                          <span>{question.difficulty || "Medium"}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-[#e9e6f2] mt-6 pt-5">
                  {selectedAssessment.status === "draft" ? (
                    <div className="space-y-3">
                      <p className="text-sm text-[#77738c]">
                        Questions must be approved by an admin before this assessment can be published.
                      </p>

                      <button
                        onClick={handlePublish}
                        disabled={
                          publishing ||
                          questions.length === 0 ||
                          questions.some(
                            (q) => q.approvalStatus !== "approved"
                          )
                        }
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 disabled:cursor-not-allowed px-5 py-3 rounded-xl font-semibold transition"
                      >
                        {publishing ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Send size={18} />
                        )}
                        Publish Assessment
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-emerald-700 flex items-center gap-2">
                      <CheckCircle2 size={18} />
                      This assessment is published.
                    </p>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {assessmentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#211a35]/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white border border-[#e9e6f2] rounded-2xl p-6 shadow-2xl">

            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-red-50">
                  <Trash2 className="text-red-500" size={24} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#25213b]">
                    Delete Assessment?
                  </h2>
                  <p className="text-sm text-[#77738c] mt-1">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAssessmentToDelete(null)}
                disabled={deletingAssessment}
                className="text-[#77738c] hover:text-[#25213b] disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>

            <div className="bg-[#f7f6fc] border border-[#e9e6f2] rounded-xl p-4 mb-5">
              <p className="text-sm text-[#77738c]">
                You are about to permanently delete:
              </p>

              <p className="font-semibold text-[#25213b] mt-2 break-words">
                {assessmentToDelete.title}
              </p>
            </div>

            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <p className="font-semibold mb-2">
                The following data will also be deleted:
              </p>

              <ul className="list-disc pl-5 space-y-1">
                <li>All assessment questions</li>
                <li>All student attempts</li>
                <li>Associated result history</li>
              </ul>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setAssessmentToDelete(null)}
                disabled={deletingAssessment}
                className="flex-1 bg-[#f0edf8] hover:bg-[#e8e2f6] text-[#514b68] disabled:opacity-50 px-4 py-3 rounded-xl font-semibold"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteAssessment}
                disabled={deletingAssessment}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 px-4 py-3 rounded-xl font-semibold"
              >
                {deletingAssessment ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    Delete Permanently
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default InstructorAssessments;
