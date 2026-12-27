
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
  X,
  Brain,
  WandSparkles,
  CircleHelp,
  ChevronRight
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
  "w-full rounded-xl border border-white/[0.09] bg-[#0d0e1c] px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-600 transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass =
  "mb-2.5 block text-sm font-semibold text-slate-300";

const buttonPrimary =
  "flex items-center justify-center gap-2 rounded-xl border border-violet-400/25 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-[0_7px_22px_rgba(124,58,237,0.2)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(139,92,246,0.3)] disabled:cursor-not-allowed disabled:opacity-50";

const buttonSecondary =
  "flex items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-white disabled:opacity-50";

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
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
    }

    if (status === "rejected") {
      return "border-rose-400/20 bg-rose-400/10 text-rose-300";
    }

    return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080914] text-slate-300">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10">
            <Loader2 className="animate-spin text-violet-300" size={30} />
          </div>
          <p className="mt-4 text-sm text-slate-400">
            Loading assessments...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] p-4 text-slate-100 sm:p-7 lg:p-9">

      {/* Ambient background */}
      <div className="pointer-events-none fixed -left-40 top-0 h-[450px] w-[450px] rounded-full bg-violet-600/[0.10] blur-[140px]" />
      <div className="pointer-events-none fixed -right-40 top-40 h-[450px] w-[450px] rounded-full bg-cyan-500/[0.06] blur-[140px]" />
      <div className="pointer-events-none fixed bottom-0 left-1/3 h-80 w-80 rounded-full bg-fuchsia-500/[0.04] blur-[130px]" />

      <div className="relative mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <header className="relative overflow-hidden rounded-[28px] border border-violet-400/20 bg-gradient-to-br from-[#26194e] via-[#191832] to-[#101827] p-6 shadow-[0_18px_55px_rgba(91,55,180,0.14)] sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-500/[0.17] blur-[100px]" />
          <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-cyan-400/[0.08] blur-[80px]" />

          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <button
                onClick={() => navigate("/dashboard")}
                className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-violet-200"
              >
                <ArrowLeft size={17} />
                Back to Dashboard
              </button>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-violet-200">
                <Sparkles size={13} />
                INSTRUCTOR WORKSPACE
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Assessment Management
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300/75">
                Create assessments, build question banks and manage
                publication with intelligent learning tools.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden h-24 w-24 items-center justify-center rounded-[28px] border border-violet-300/20 bg-white/[0.05] shadow-[0_0_45px_rgba(139,92,246,0.12)] sm:flex">
                <ClipboardList size={47} className="text-violet-200" />
              </div>
            </div>
          </div>
        </header>

        {/* Notifications */}
        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/[0.08] p-4 text-rose-300">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.08] p-4 text-emerald-300">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
            <p className="text-sm">{success}</p>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            icon={ClipboardList}
            label="Total Assessments"
            value={assessments.length}
            color="violet"
            description="All your created assessments"
          />

          <SummaryCard
            icon={CheckCircle2}
            label="Published"
            value={assessments.filter((a) => a.status === "published").length}
            color="emerald"
            description="Available to students"
          />

          <SummaryCard
            icon={Clock}
            label="Drafts"
            value={assessments.filter((a) => a.status === "draft").length}
            color="amber"
            description="Still being prepared"
          />
        </div>

        {/* Create Assessment Form */}
        {showAssessmentForm && (
          <section className="overflow-hidden rounded-[24px] border border-violet-400/20 bg-[#111222]/95 shadow-[0_15px_45px_rgba(0,0,0,0.25)] backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] bg-gradient-to-r from-violet-500/[0.10] to-transparent p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
                  <Plus size={21} className="text-violet-300" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Create New Assessment
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Configure your assessment details
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAssessmentForm(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAssessment} className="space-y-5 p-5 sm:p-7">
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
                  className={inputClass}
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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

              <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-5">
                <button
                  type="submit"
                  disabled={savingAssessment}
                  className={buttonPrimary}
                >
                  {savingAssessment && <Loader2 className="animate-spin" size={18} />}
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

        {/* Assessment Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

          {/* Assessment List */}
          <section className="overflow-hidden rounded-[24px] border border-violet-400/15 bg-[#111222]/90 shadow-[0_12px_35px_rgba(0,0,0,0.2)] backdrop-blur-xl lg:col-span-2">
            <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
              <div>
                <h2 className="font-bold text-white">Your Assessments</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Select one to manage
                </p>
              </div>

              <button
                onClick={loadInitialData}
                className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-2.5 text-slate-400 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-violet-300"
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="p-4">
              {assessments.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/10">
                    <ClipboardList size={27} className="text-violet-300" />
                  </div>
                  <p className="mt-4 font-semibold text-slate-300">
                    No assessments yet
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Create your first assessment to get started.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {assessments.map((assessment, index) => (
                    <div
                      key={assessment._id}
                      className={`group flex items-stretch gap-2 rounded-2xl border p-2 transition duration-200 ${
                        selectedAssessment?._id === assessment._id
                          ? "border-violet-400/40 bg-gradient-to-r from-violet-500/[0.14] to-indigo-500/[0.05] shadow-[0_0_24px_rgba(139,92,246,0.08)]"
                          : "border-white/[0.06] bg-[#17182b]/80 hover:border-violet-400/25 hover:bg-[#1a1b30]"
                      }`}
                    >
                      <button
                        onClick={() => openAssessment(assessment)}
                        className="min-w-0 flex-1 p-3 text-left"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                            selectedAssessment?._id === assessment._id
                              ? "border-violet-300/25 bg-violet-400/15 text-violet-200"
                              : "border-white/[0.07] bg-white/[0.04] text-slate-400"
                          }`}>
                            <span className="text-sm font-bold">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-bold text-slate-100">
                              {assessment.title}
                            </p>

                            <p className="mt-1 truncate text-xs text-slate-500">
                              {assessment.course?.title || "Course"}
                            </p>

                            <span className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusStyle(assessment.status)}`}>
                              {assessment.status || "draft"}
                            </span>
                          </div>

                          <ChevronRight size={16} className="mt-1 shrink-0 text-slate-600 transition group-hover:text-violet-300" />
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
                        className="shrink-0 self-center rounded-xl p-3 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Selected Assessment Details */}
          <section className="min-w-0 overflow-hidden rounded-[24px] border border-violet-400/15 bg-[#111222]/90 shadow-[0_12px_35px_rgba(0,0,0,0.2)] backdrop-blur-xl lg:col-span-3">

            {!selectedAssessment ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-[26px] border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-500/10 shadow-[0_0_40px_rgba(139,92,246,0.12)]">
                  <BookOpen size={37} className="text-violet-300" />
                </div>

                <h2 className="mt-6 text-xl font-bold text-white">
                  Select an assessment
                </h2>

                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                  Choose an assessment from the list to manage its questions,
                  generate AI questions and publish it.
                </p>
              </div>
            ) : (
              <>
                <div className="border-b border-white/[0.07] bg-gradient-to-r from-violet-500/[0.08] to-transparent p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.15em] text-violet-300">
                        <ClipboardList size={15} />
                        SELECTED ASSESSMENT
                      </div>

                      <h2 className="break-words text-xl font-extrabold text-white sm:text-2xl">
                        {selectedAssessment.title}
                      </h2>

                      <p className="mt-2 text-sm text-slate-400">
                        Manage questions and publication settings.
                      </p>
                    </div>

                    <span className={`self-start rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(selectedAssessment.status)}`}>
                      {selectedAssessment.status || "draft"}
                    </span>
                  </div>
                </div>

                <div className="space-y-6 p-5 sm:p-6">

                  {/* Assessment information */}
                  <div className="grid grid-cols-2 gap-3">
                    <InfoCard
                      icon={Clock}
                      label="Duration"
                      value={`${selectedAssessment.durationMinutes} minutes`}
                      color="cyan"
                    />

                    <InfoCard
                      icon={CircleHelp}
                      label="Total Questions"
                      value={questions.length}
                      color="violet"
                    />
                  </div>

                  {/* Action Buttons */}
                  {selectedAssessment.status === "draft" && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                        className="flex items-center justify-center gap-2 rounded-xl border border-fuchsia-400/20 bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 px-4 py-3 text-sm font-bold text-fuchsia-200 transition hover:border-fuchsia-400/40 hover:from-violet-600/30 hover:to-fuchsia-600/30"
                      >
                        <Sparkles size={18} />
                        Generate with AI
                      </button>
                    </div>
                  )}

                  {selectedAssessment.status === "published" && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-500/[0.08] p-4 text-sm text-amber-300">
                      <AlertCircle size={19} className="mt-0.5 shrink-0" />
                      This assessment is published. AI question generation is available only for draft assessments.
                    </div>
                  )}

                  {/* AI Question Form */}
                  {showAIForm && selectedAssessment.status === "draft" && (
                    <form
                      onSubmit={handleGenerateAIQuestions}
                      className="overflow-hidden rounded-2xl border border-fuchsia-400/20 bg-[#17152b]"
                    >
                      <div className="flex items-center gap-3 border-b border-fuchsia-400/10 bg-gradient-to-r from-violet-500/15 to-fuchsia-500/[0.05] p-5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/10">
                          <Brain size={22} className="text-fuchsia-300" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white">
                            AI Question Generator
                          </h3>
                          <p className="mt-1 text-xs text-slate-400">
                            Powered by Google Gemini AI
                          </p>
                        </div>
                      </div>

                      <div className="space-y-5 p-5">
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
                            className={inputClass}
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
                            <p className="mt-2 text-xs text-amber-300">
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
                            required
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

                        <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-4">
                          <button
                            type="submit"
                            disabled={generatingAI || topics.length === 0}
                            className={buttonPrimary}
                          >
                            {generatingAI ? (
                              <Loader2 size={18} className="animate-spin" />
                            ) : (
                              <WandSparkles size={18} />
                            )}
                            {generatingAI ? "Generating..." : "Generate Questions"}
                          </button>

                          <button
                            type="button"
                            onClick={() => setShowAIForm(false)}
                            className={buttonSecondary}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {/* Manual Question Form */}
                  {showQuestionForm && selectedAssessment.status === "draft" && (
                    <form
                      onSubmit={handleCreateQuestion}
                      className="overflow-hidden rounded-2xl border border-violet-400/20 bg-[#17182b]"
                    >
                      <div className="flex items-center gap-3 border-b border-violet-400/10 bg-violet-500/[0.08] p-5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
                          <Plus size={22} className="text-violet-300" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white">
                            Add New Question
                          </h3>
                          <p className="mt-1 text-xs text-slate-400">
                            Create a multiple-choice question
                          </p>
                        </div>
                      </div>

                      <div className="space-y-5 p-5">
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
                          <label className={labelClass}>Answer Options *</label>
                          <p className="mb-3 text-xs text-slate-500">
                            Select the radio button beside the correct answer.
                          </p>

                          <div className="space-y-3">
                            {questionForm.options.map((option, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 sm:gap-3"
                              >
                                <input
                                  type="radio"
                                  name="correctOption"
                                  checked={questionForm.correctOption === index}
                                  onChange={() =>
                                    setQuestionForm({
                                      ...questionForm,
                                      correctOption: index
                                    })
                                  }
                                  className="h-4 w-4 accent-violet-500"
                                  title="Mark as correct answer"
                                />

                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-400/15 bg-violet-500/10 text-xs font-bold text-violet-300">
                                  {String.fromCharCode(65 + index)}
                                </span>

                                <input
                                  required
                                  value={option}
                                  onChange={(e) =>
                                    handleOptionChange(index, e.target.value)
                                  }
                                  placeholder={`Option ${String.fromCharCode(65 + index)}`}
                                  className={`${inputClass} min-w-0 flex-1`}
                                />

                                {questionForm.options.length > 2 && (
                                  <button
                                    type="button"
                                    onClick={() => removeOption(index)}
                                    className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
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
                              className="mt-4 flex items-center gap-2 text-sm font-semibold text-violet-300 transition hover:text-violet-200"
                            >
                              <Plus size={16} />
                              Add another option
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

                        <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-4">
                          <button
                            type="submit"
                            disabled={savingQuestion}
                            className={buttonPrimary}
                          >
                            {savingQuestion && (
                              <Loader2 size={18} className="animate-spin" />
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
                      </div>
                    </form>
                  )}

                  {/* Questions */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-white">
                          Assessment Questions
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Review question content and approval status
                        </p>
                      </div>

                      <span className="rounded-full border border-violet-400/15 bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-300">
                        {questions.length} Questions
                      </span>
                    </div>

                    {questionsLoading ? (
                      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/[0.06] bg-[#0d0e1c] py-12">
                        <Loader2 className="animate-spin text-violet-300" size={25} />
                        <p className="text-xs text-slate-500">
                          Loading questions...
                        </p>
                      </div>
                    ) : questions.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0d0e1c] px-5 py-10 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/10">
                          <HelpCircle size={27} className="text-violet-300" />
                        </div>
                        <p className="mt-4 font-semibold text-slate-300">
                          No questions added yet
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                          Add a question manually or use AI question generation.
                        </p>
                      </div>
                    ) : (
                      questions.map((question, index) => (
                        <div
                          key={question._id}
                          className="rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#17182b] to-[#111222] p-4 transition hover:border-violet-400/20 sm:p-5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-400/15 bg-violet-500/10 text-xs font-bold text-violet-300">
                                {String(index + 1).padStart(2, "0")}
                              </span>

                              <p className="break-words pt-1 text-sm font-semibold leading-6 text-slate-100">
                                {question.questionText}
                              </p>
                            </div>

                            <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusStyle(question.approvalStatus)}`}>
                              {question.approvalStatus || "pending"}
                            </span>
                          </div>

                          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {(question.options || []).map((option, optionIndex) => (
                              <div
                                key={optionIndex}
                                className="flex items-start gap-2 rounded-lg border border-white/[0.04] bg-white/[0.025] px-3 py-2.5"
                              >
                                <span className="text-xs font-bold text-slate-500">
                                  {String.fromCharCode(65 + optionIndex)}.
                                </span>
                                <p className="text-xs leading-5 text-slate-400">
                                  {option.text || option}
                                </p>
                              </div>
                            ))}
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-3">
                            <span className="rounded-lg bg-white/[0.04] px-3 py-1.5 text-[11px] text-slate-400">
                              {question.marks} marks
                            </span>
                            <span className="rounded-lg bg-white/[0.04] px-3 py-1.5 text-[11px] capitalize text-slate-400">
                              {question.difficulty || "Medium"}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Publish */}
                  <div className="border-t border-white/[0.08] pt-5">
                    {selectedAssessment.status === "draft" ? (
                      <div className="space-y-4">
                        <div className="flex items-start gap-3 rounded-xl border border-amber-400/15 bg-amber-500/[0.06] p-4">
                          <AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-300" />
                          <p className="text-xs leading-5 text-amber-200/80">
                            Questions must be approved by an admin before this assessment can be published.
                          </p>
                        </div>

                        <button
                          onClick={handlePublish}
                          disabled={
                            publishing ||
                            questions.length === 0 ||
                            questions.some(
                              (q) => q.approvalStatus !== "approved"
                            )
                          }
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3.5 text-sm font-bold text-white shadow-[0_7px_22px_rgba(16,185,129,0.12)] transition hover:-translate-y-0.5 hover:from-emerald-500 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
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
                      <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.07] p-4 text-sm font-semibold text-emerald-300">
                        <CheckCircle2 size={19} />
                        This assessment is published.
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {assessmentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-md overflow-hidden rounded-[24px] border border-rose-400/20 bg-[#111222] shadow-[0_25px_80px_rgba(0,0,0,0.65)]">

            <div className="border-b border-white/[0.07] bg-gradient-to-r from-rose-500/[0.10] to-transparent p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10">
                    <Trash2 size={23} className="text-rose-400" />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Delete Assessment?
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAssessmentToDelete(null)}
                  disabled={deletingAssessment}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl border border-white/[0.07] bg-[#0b0c18] p-4">
                <p className="text-xs text-slate-500">
                  You are about to permanently delete:
                </p>
                <p className="mt-2 break-words font-bold text-white">
                  {assessmentToDelete.title}
                </p>
              </div>

              <div className="rounded-xl border border-rose-400/15 bg-rose-500/[0.07] p-4">
                <p className="mb-3 text-sm font-bold text-rose-300">
                  Associated data may also be deleted:
                </p>
                <ul className="list-disc space-y-2 pl-5 text-xs leading-5 text-slate-400">
                  <li>All assessment questions</li>
                  <li>All student attempts</li>
                  <li>Associated result history</li>
                </ul>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setAssessmentToDelete(null)}
                  disabled={deletingAssessment}
                  className="flex-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.08] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDeleteAssessment}
                  disabled={deletingAssessment}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-3 text-sm font-bold text-white transition hover:from-rose-500 hover:to-red-500 disabled:opacity-50"
                >
                  {deletingAssessment ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={17} />
                      Delete Permanently
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, color, description }) {
  const styles = {
    violet: {
      icon: "border-violet-400/20 bg-violet-500/10 text-violet-300",
      value: "text-violet-200",
      glow: "hover:border-violet-400/30"
    },
    emerald: {
      icon: "border-emerald-400/20 bg-emerald-500/10 text-emerald-300",
      value: "text-emerald-200",
      glow: "hover:border-emerald-400/30"
    },
    amber: {
      icon: "border-amber-400/20 bg-amber-500/10 text-amber-300",
      value: "text-amber-200",
      glow: "hover:border-amber-400/30"
    }
  };

  const style = styles[color] || styles.violet;

  return (
    <div className={`group rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#17172d] to-[#111120] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.18)] transition duration-300 ${style.glow}`}>
      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${style.icon}`}>
          <Icon size={21} />
        </div>
        <Sparkles size={17} className="text-slate-600 transition group-hover:text-violet-300" />
      </div>

      <p className="mt-5 text-sm text-slate-400">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold tracking-tight ${style.value}`}>
        {value}
      </p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value, color }) {
  const styles = {
    violet: "border-violet-400/15 bg-violet-500/[0.08] text-violet-300",
    cyan: "border-cyan-400/15 bg-cyan-500/[0.08] text-cyan-300"
  };

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0d0e1c] p-4">
      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg border ${styles[color] || styles.violet}`}>
        <Icon size={18} />
      </div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-words text-lg font-bold text-white">{value}</p>
    </div>
  );
}

export default InstructorAssessments;
