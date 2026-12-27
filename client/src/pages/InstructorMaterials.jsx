
import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  FileText,
  Video,
  Link as LinkIcon,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Trash2,
  ExternalLink,
  RefreshCw,
  Upload,
  X
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function InstructorMaterials() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [materials, setMaterials] = useState([]);

  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");

  const [loading, setLoading] = useState(true);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [topicSaving, setTopicSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [topicForm, setTopicForm] = useState({
    title: "",
    description: "",
    estimatedDuration: 30,
    learningObjectives: ""
  });

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "pdf",
    content: "",
    resourceUrl: "",
    order: 1
  });

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/courses");
      const courseList = response.data.courses || [];

      setCourses(courseList);

      if (courseList.length > 0) {
        setSelectedCourse((current) =>
          courseList.some((course) => course._id === current)
            ? current
            : courseList[0]._id
        );
      } else {
        setSelectedCourse("");
        setTopics([]);
        setMaterials([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTopics = useCallback(async () => {
    if (!selectedCourse) {
      setTopics([]);
      setSelectedTopic("");
      setMaterials([]);
      return;
    }

    try {
      setTopicsLoading(true);
      setError("");

      const response = await API.get(
        `/topics/course/${selectedCourse}`
      );

      const topicList = response.data.topics || [];
      setTopics(topicList);

      setSelectedTopic((current) =>
        topicList.some((topic) => topic._id === current)
          ? current
          : topicList[0]?._id || ""
      );
    } catch (err) {
      setTopics([]);
      setSelectedTopic("");
      setError(
        err.response?.data?.message || "Unable to load course topics."
      );
    } finally {
      setTopicsLoading(false);
    }
  }, [selectedCourse]);

  const loadMaterials = useCallback(async () => {
    if (!selectedTopic) {
      setMaterials([]);
      return;
    }

    try {
      setMaterialsLoading(true);
      setError("");

      const response = await API.get(
        `/learning-materials/topic/${selectedTopic}`
      );

      setMaterials(response.data.materials || []);
    } catch (err) {
      setMaterials([]);
      setError(
        err.response?.data?.message || "Unable to load learning materials."
      );
    } finally {
      setMaterialsLoading(false);
    }
  }, [selectedTopic]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: name === "order" ? Number(value) : value
    }));
  };

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      type: "pdf",
      content: "",
      resourceUrl: "",
      order: materials.length + 1
    });

    setSelectedFile(null);
  };

  const resetTopicForm = () => {
    setTopicForm({
      title: "",
      description: "",
      estimatedDuration: 30,
      learningObjectives: ""
    });
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();

    if (!selectedCourse) {
      setError("Please select a course first.");
      return;
    }

    if (topicForm.title.trim().length < 3) {
      setError("Topic title must contain at least 3 characters.");
      return;
    }

    if (!topicForm.description.trim()) {
      setError("Please enter a topic description.");
      return;
    }

    try {
      setTopicSaving(true);
      setError("");
      setSuccess("");

      const nextOrder =
        topics.length > 0
          ? Math.max(...topics.map((topic) => Number(topic.order) || 0)) + 1
          : 1;

      const payload = {
        courseId: selectedCourse,
        title: topicForm.title.trim(),
        description: topicForm.description.trim(),
        order: nextOrder,
        estimatedDuration: Number(topicForm.estimatedDuration) || 30,
        learningObjectives: topicForm.learningObjectives
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean)
      };

      const response = await API.post("/topics", payload);

      const createdTopic = response.data.topic;

      // Refresh the topic list after successful creation.
      const topicsResponse = await API.get(
        `/topics/course/${selectedCourse}`
      );

      const updatedTopics = topicsResponse.data.topics || [];
      setTopics(updatedTopics);

      const newTopic =
        createdTopic?._id
          ? updatedTopics.find((topic) => topic._id === createdTopic._id)
          : updatedTopics.find(
              (topic) =>
                topic.title === payload.title &&
                Number(topic.order) === nextOrder
            );

      if (newTopic) {
        setSelectedTopic(newTopic._id);
      }

      setShowTopicForm(false);
      resetTopicForm();
      setShowForm(false);

      setSuccess(
        response.data.message || "Topic created successfully!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create topic."
      );
    } finally {
      setTopicSaving(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    setError("");
    setSelectedFile(null);

    if (!file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF file.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("PDF file size must not exceed 10 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleCreateMaterial = async (e) => {
    e.preventDefault();

    if (!selectedTopic) {
      setError("Please select a topic first.");
      return;
    }

    if (form.type === "pdf" && !selectedFile && !form.resourceUrl.trim()) {
      setError("Please select a PDF file or provide a PDF URL.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = new FormData();

      payload.append("topicId", selectedTopic);
      payload.append("title", form.title.trim());
      payload.append("description", form.description.trim());
      payload.append("type", form.type);
      payload.append("order", String(form.order));

      if (form.type === "text") {
        payload.append("content", form.content.trim());
      } else if (form.type === "pdf" && selectedFile) {
        payload.append("file", selectedFile);
      } else {
        payload.append("resourceUrl", form.resourceUrl.trim());
      }

      const response = await API.post(
        "/learning-materials",
        payload
      );

      setSuccess(
        response.data.message || "Learning material added successfully!"
      );

      resetForm();
      setShowForm(false);

      await loadMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add learning material."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this learning material?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await API.delete(`/learning-materials/${materialId}`);

      setSuccess("Learning material deleted successfully.");
      await loadMaterials();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete learning material."
      );
    }
  };

  const getMaterialIcon = (type) => {
    if (type === "video") return Video;
    if (type === "link") return LinkIcon;
    return FileText;
  };

  const selectedCourseName =
    courses.find((course) => course._id === selectedCourse)?.title || "";

  const selectedTopicName =
    topics.find((topic) => topic._id === selectedTopic)?.title || "";

  const getResourceUrl = (material) => {
    const apiBaseUrl = API.defaults.baseURL || "http://localhost:5000/api";
    const serverBaseUrl = apiBaseUrl.replace(/\/api\/?$/, "");

    if (material.filePath) {
      return `${serverBaseUrl}${material.filePath}`;
    }

    if (material.resourceUrl?.startsWith("/uploads/")) {
      return `${serverBaseUrl}${material.resourceUrl}`;
    }

    return material.resourceUrl;
  };

  const cardStyle =
    "rounded-2xl border border-violet-400/15 bg-[#111222]/90 shadow-[0_8px_30px_rgba(0,0,0,0.22)] backdrop-blur-xl";

  const inputStyle =
    "w-full rounded-xl border border-white/10 bg-[#101120] px-4 py-3 text-slate-100 outline-none placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-50";

  const labelStyle =
    "mb-2 block text-sm font-semibold text-slate-300";

  const primaryButton =
    "flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-3 font-semibold text-white shadow-[0_5px_20px_rgba(124,58,237,0.2)] transition hover:-translate-y-0.5 hover:from-violet-500 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50";

  const secondaryButton =
    "rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3 font-medium text-slate-300 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-white";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] text-slate-100">
      <div className="pointer-events-none fixed -left-40 top-0 h-96 w-96 rounded-full bg-violet-600/[0.09] blur-[120px]" />
      <div className="pointer-events-none fixed -right-40 top-40 h-96 w-96 rounded-full bg-cyan-500/[0.06] blur-[120px]" />

      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] bg-[#080914]/85 px-6 py-5 shadow-lg shadow-black/10 backdrop-blur-2xl md:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 shadow-[0_0_22px_rgba(139,92,246,0.12)]">
            <BookOpen className="text-violet-300" size={25} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            Lumora <span className="text-violet-400">AI</span>
          </h1>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className={secondaryButton}
        >
          Back to Dashboard
        </button>
      </header>

      <main className="relative mx-auto max-w-6xl px-5 py-10 md:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-[0.2em] text-violet-400">
              INSTRUCTOR WORKSPACE
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Learning Materials
            </h2>

            <p className="mt-2 text-slate-400">
              Add and organize study materials for your students.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setShowTopicForm((current) => !current);
                setShowForm(false);
                setError("");
                setSuccess("");
              }}
              disabled={!selectedCourse}
              className={secondaryButton}
            >
              <span className="inline-flex items-center gap-2">
                <Plus size={18} />
                Add Topic
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm((current) => !current);
                setShowTopicForm(false);
                setError("");
                setSuccess("");
              }}
              disabled={!selectedTopic}
              className={primaryButton}
            >
              <Plus size={19} />
              Add Material
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-500/[0.08] p-4 text-sm text-rose-300">
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.08] p-4 text-sm text-emerald-300">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <section className={`${cardStyle} mb-8 grid gap-5 p-6 md:grid-cols-2`}>
          <div>
            <label className={labelStyle}>Select Course</label>

            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setSelectedTopic("");
                setMaterials([]);
                setShowForm(false);
                setShowTopicForm(false);
              }}
              className={inputStyle}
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
            <label className={labelStyle}>Select Topic</label>

            <select
              value={selectedTopic}
              onChange={(e) => {
                setSelectedTopic(e.target.value);
                setShowForm(false);
              }}
              disabled={!selectedCourse || topicsLoading}
              className={inputStyle}
            >
              <option value="">Choose a topic</option>
              {topics.map((topic) => (
                <option key={topic._id} value={topic._id}>
                  {topic.title}
                </option>
              ))}
            </select>
          </div>
        </section>

        {loading || topicsLoading ? (
          <div className={`${cardStyle} flex items-center justify-center p-12`}>
            <Loader2 className="animate-spin text-violet-400" />
            <span className="ml-3 text-slate-400">
              Loading learning materials...
            </span>
          </div>
        ) : courses.length === 0 ? (
          <div className={`${cardStyle} p-10 text-center`}>
            <BookOpen className="mx-auto text-violet-300" size={40} />
            <h3 className="mt-4 text-xl font-bold text-white">
              No Courses Available
            </h3>
            <p className="mt-2 text-slate-400">
              Ask the administrator to assign a course to your account.
            </p>
          </div>
        ) : selectedCourse && topics.length === 0 ? (
          <div className={`${cardStyle} p-10 text-center`}>
            <BookOpen className="mx-auto text-amber-300" size={38} />
            <h3 className="mt-4 text-xl font-bold text-white">
              No Topics Found
            </h3>
            <p className="mt-2 text-slate-400">
              Create a topic for {selectedCourseName} before adding materials.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowTopicForm(true);
                setShowForm(false);
                setError("");
              }}
              className={`${primaryButton} mx-auto mt-5`}
            >
              <Plus size={18} />
              Create First Topic
            </button>
          </div>
        ) : null}

        {showTopicForm && selectedCourse && (
          <form
            onSubmit={handleCreateTopic}
            className={`${cardStyle} mb-8 space-y-5 border-violet-400/25 p-6`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Create New Topic
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Course: {selectedCourseName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowTopicForm(false);
                  resetTopicForm();
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                title="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <label className={labelStyle}>Topic Title *</label>
              <input
                value={topicForm.title}
                onChange={(e) =>
                  setTopicForm((current) => ({
                    ...current,
                    title: e.target.value
                  }))
                }
                required
                minLength={3}
                maxLength={150}
                placeholder="Example: Introduction to JavaScript"
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Topic Description *</label>
              <textarea
                value={topicForm.description}
                onChange={(e) =>
                  setTopicForm((current) => ({
                    ...current,
                    description: e.target.value
                  }))
                }
                required
                maxLength={2000}
                rows={3}
                placeholder="Describe what students will learn in this topic..."
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>
                Estimated Duration (minutes)
              </label>
              <input
                type="number"
                min="1"
                value={topicForm.estimatedDuration}
                onChange={(e) =>
                  setTopicForm((current) => ({
                    ...current,
                    estimatedDuration: e.target.value
                  }))
                }
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>
                Learning Objectives (optional)
              </label>
              <textarea
                value={topicForm.learningObjectives}
                onChange={(e) =>
                  setTopicForm((current) => ({
                    ...current,
                    learningObjectives: e.target.value
                  }))
                }
                rows={4}
                placeholder={"Understand the basics\nWrite simple programs\nPractice coding examples"}
                className={inputStyle}
              />
              <p className="mt-2 text-xs text-slate-500">
                Enter each learning objective on a separate line.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-5">
              <button
                type="submit"
                disabled={topicSaving}
                className={primaryButton}
              >
                {topicSaving ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Plus size={18} />
                )}
                {topicSaving ? "Creating Topic..." : "Create Topic"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowTopicForm(false);
                  resetTopicForm();
                }}
                className={secondaryButton}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {showForm && selectedTopic && (
          <form
            onSubmit={handleCreateMaterial}
            className={`${cardStyle} mb-8 space-y-5 border-violet-400/25 p-6`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-white">
                Add Learning Material
              </h3>

              <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
                {selectedTopicName}
              </span>
            </div>

            <div>
              <label className={labelStyle}>Material Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleFormChange}
                required
                minLength={3}
                maxLength={150}
                placeholder="Enter material title"
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleFormChange}
                rows={3}
                placeholder="Describe this material..."
                className={inputStyle}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelStyle}>Material Type *</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={(e) => {
                    handleFormChange(e);
                    setSelectedFile(null);
                  }}
                  className={inputStyle}
                >
                  <option value="pdf">PDF</option>
                  <option value="video">Video</option>
                  <option value="link">External Link</option>
                  <option value="text">Text Notes</option>
                </select>
              </div>

              <div>
                <label className={labelStyle}>Display Order *</label>
                <input
                  type="number"
                  name="order"
                  value={form.order}
                  onChange={handleFormChange}
                  min="1"
                  required
                  className={inputStyle}
                />
              </div>
            </div>

            {form.type === "text" ? (
              <div>
                <label className={labelStyle}>Learning Content *</label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleFormChange}
                  required
                  rows={7}
                  placeholder="Enter your learning notes here..."
                  className={inputStyle}
                />
              </div>
            ) : form.type === "pdf" ? (
              <div>
                <label className={labelStyle}>Upload PDF File *</label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-400/25 bg-[#17182b]/70 p-8 transition hover:border-violet-400/60 hover:bg-violet-500/[0.06]">
                  <div className="mb-3 rounded-2xl bg-violet-500/10 p-4">
                    <Upload size={30} className="text-violet-300" />
                  </div>

                  <span className="font-medium text-slate-100">
                    {selectedFile ? selectedFile.name : "Choose a PDF file"}
                  </span>

                  <span className="mt-2 text-xs text-slate-500">
                    PDF only · Maximum size 10 MB
                  </span>

                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {selectedFile && (
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-400/20 bg-emerald-500/[0.08] p-3 text-sm">
                    <span className="text-emerald-300">
                      {selectedFile.name} ·{" "}
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-rose-400 transition hover:text-rose-300"
                      title="Remove selected file"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}

                <div className="mt-4">
                  <label className={labelStyle}>
                    Or provide a PDF URL
                  </label>
                  <input
                    type="url"
                    name="resourceUrl"
                    value={form.resourceUrl}
                    onChange={handleFormChange}
                    placeholder="https://example.com/document.pdf"
                    className={inputStyle}
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className={labelStyle}>
                  {form.type === "video" ? "Video URL *" : "Resource URL *"}
                </label>
                <input
                  type="url"
                  name="resourceUrl"
                  value={form.resourceUrl}
                  onChange={handleFormChange}
                  required
                  placeholder="https://example.com/resource"
                  className={inputStyle}
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-5">
              <button
                type="submit"
                disabled={saving}
                className={primaryButton}
              >
                {saving ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Plus size={18} />
                )}
                {saving ? "Uploading..." : "Save Material"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className={secondaryButton}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {selectedTopic && (
          <section className={`${cardStyle} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] p-6">
              <div>
                <h3 className="text-xl font-bold text-white">
                  Study Resources
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedCourseName} / {selectedTopicName}
                </p>
              </div>

              <button
                type="button"
                onClick={loadMaterials}
                disabled={materialsLoading}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-violet-200"
              >
                <RefreshCw
                  size={15}
                  className={materialsLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {materialsLoading ? (
              <div className="flex items-center justify-center p-12">
                <Loader2 className="animate-spin text-violet-400" />
                <span className="ml-3 text-slate-400">
                  Loading resources...
                </span>
              </div>
            ) : materials.length === 0 ? (
              <div className="p-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10">
                  <BookOpen className="text-violet-300" size={30} />
                </div>

                <h4 className="mt-4 font-semibold text-white">
                  No Learning Materials Yet
                </h4>

                <p className="mt-2 text-sm text-slate-400">
                  Add your first study resource for this topic.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {materials.map((material) => {
                  const Icon = getMaterialIcon(material.type);
                  const resourceUrl = getResourceUrl(material);

                  return (
                    <div
                      key={material._id}
                      className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-white/[0.025]"
                    >
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="rounded-xl border border-violet-400/15 bg-violet-500/10 p-3">
                          <Icon className="text-violet-300" size={23} />
                        </div>

                        <div className="min-w-0">
                          <h4 className="font-semibold text-slate-100">
                            {material.title}
                          </h4>

                          <p className="mt-1 text-sm text-slate-400">
                            {material.description || "No description"}
                          </p>

                          <p className="mt-2 text-xs uppercase tracking-wide text-slate-500">
                            {material.type} · Order {material.order}
                          </p>

                          {material.fileName && (
                            <p className="mt-1 text-xs text-violet-300">
                              {material.fileName}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {resourceUrl && (
                          <a
                            href={resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-cyan-400/20 bg-cyan-500/[0.06] p-2 text-cyan-300 transition hover:bg-cyan-500/15"
                            title="Open resource"
                          >
                            <ExternalLink size={17} />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteMaterial(material._id)}
                          className="rounded-lg border border-rose-400/20 bg-rose-500/[0.06] p-2 text-rose-300 transition hover:bg-rose-500/15"
                          title="Delete material"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default InstructorMaterials;
