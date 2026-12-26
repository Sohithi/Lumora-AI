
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

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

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
    "rounded-2xl border border-[#e9e3f5] bg-white shadow-[0_5px_20px_rgba(48,35,91,0.05)]";

  const inputStyle =
    "w-full rounded-xl border border-[#e3dcef] bg-[#fcfbff] px-4 py-3 text-[#292342] outline-none focus:border-[#7656d6] focus:ring-2 focus:ring-[#7656d6]/15";

  return (
    <div className="min-h-screen bg-[#f7f6fc] text-[#292342]">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[#e9e3f5] bg-white/95 px-6 py-5 shadow-sm backdrop-blur md:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eee9ff]">
            <BookOpen className="text-[#7656d6]" size={25} />
          </div>
          <h1 className="text-2xl font-bold">
            Lumora <span className="text-[#7656d6]">AI</span>
          </h1>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="rounded-xl border border-[#e9e3f5] px-4 py-2.5 text-sm font-medium text-[#77738c] hover:bg-[#f5f2fc]"
        >
          Back to Dashboard
        </button>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-widest text-[#7656d6]">
              INSTRUCTOR WORKSPACE
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[#292342]">
              Learning Materials
            </h2>
            <p className="mt-2 text-[#77738c]">
              Add and organize study materials for your students.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm((current) => !current);
              setError("");
              setSuccess("");
            }}
            disabled={!selectedTopic}
            className="flex items-center gap-2 rounded-xl bg-[#7656d6] px-5 py-3 font-semibold text-white hover:bg-[#6040bd] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={19} />
            Add Material
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#f4cbd2] bg-[#fff0f2] p-4 text-sm text-[#c43e56]">
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#c8ead8] bg-[#eaf8f0] p-4 text-sm text-[#16845b]">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <section className={`${cardStyle} mb-8 grid gap-5 p-6 md:grid-cols-2`}>
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#55506d]">
              Select Course
            </label>

            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setSelectedTopic("");
                setMaterials([]);
                setShowForm(false);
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
            <label className="mb-2 block text-sm font-semibold text-[#55506d]">
              Select Topic
            </label>

            <select
              value={selectedTopic}
              onChange={(e) => {
                setSelectedTopic(e.target.value);
                setShowForm(false);
              }}
              disabled={!selectedCourse || topicsLoading}
              className={`${inputStyle} disabled:opacity-50`}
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
            <Loader2 className="animate-spin text-[#7656d6]" />
            <span className="ml-3 text-[#77738c]">
              Loading learning materials...
            </span>
          </div>
        ) : courses.length === 0 ? (
          <div className={`${cardStyle} p-10 text-center`}>
            <BookOpen className="mx-auto text-[#7656d6]" size={40} />
            <h3 className="mt-4 text-xl font-bold">No Courses Available</h3>
            <p className="mt-2 text-[#77738c]">
              Ask the administrator to assign a course to your account.
            </p>
          </div>
        ) : selectedCourse && topics.length === 0 ? (
          <div className={`${cardStyle} p-10 text-center`}>
            <BookOpen className="mx-auto text-[#b7791f]" size={38} />
            <h3 className="mt-4 text-xl font-bold">No Topics Found</h3>
            <p className="mt-2 text-[#77738c]">
              Create a topic for {selectedCourseName} before adding materials.
            </p>
          </div>
        ) : null}

        {showForm && selectedTopic && (
          <form
            onSubmit={handleCreateMaterial}
            className={`${cardStyle} mb-8 space-y-5 border-[#dcd1f5] p-6`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-[#292342]">
                Add Learning Material
              </h3>
              <span className="rounded-full bg-[#eee9ff] px-3 py-1 text-xs font-semibold text-[#7656d6]">
                {selectedTopicName}
              </span>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#55506d]">
                Material Title *
              </label>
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
              <label className="mb-2 block text-sm font-medium text-[#55506d]">
                Description
              </label>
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
                <label className="mb-2 block text-sm font-medium text-[#55506d]">
                  Material Type *
                </label>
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
                <label className="mb-2 block text-sm font-medium text-[#55506d]">
                  Display Order *
                </label>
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
                <label className="mb-2 block text-sm font-medium text-[#55506d]">
                  Learning Content *
                </label>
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
                <label className="mb-2 block text-sm font-medium text-[#55506d]">
                  Upload PDF File *
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#d6cbed] bg-[#fcfbff] p-8 transition hover:border-[#7656d6] hover:bg-[#f7f3ff]">
                  <Upload size={30} className="mb-3 text-[#7656d6]" />

                  <span className="font-medium text-[#292342]">
                    {selectedFile ? selectedFile.name : "Choose a PDF file"}
                  </span>

                  <span className="mt-2 text-xs text-[#9690a8]">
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
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-[#eaf8f0] p-3 text-sm">
                    <span className="text-[#16845b]">
                      {selectedFile.name} ·{" "}
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-[#d94b62]"
                      title="Remove selected file"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label className="mb-2 block text-sm font-medium text-[#55506d]">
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

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#7656d6] px-5 py-3 font-semibold text-white hover:bg-[#6040bd] disabled:opacity-50"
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
                className="rounded-xl border border-[#e9e3f5] px-5 py-3 text-[#77738c] hover:bg-[#f5f2fc]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {selectedTopic && (
          <section className={`${cardStyle} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eeeaf5] p-6">
              <div>
                <h3 className="text-xl font-bold text-[#292342]">
                  Study Resources
                </h3>
                <p className="mt-1 text-sm text-[#77738c]">
                  {selectedCourseName} / {selectedTopicName}
                </p>
              </div>

              <button
                onClick={loadMaterials}
                disabled={materialsLoading}
                className="flex items-center gap-2 rounded-xl border border-[#e9e3f5] px-3 py-2 text-sm font-medium text-[#77738c] hover:bg-[#f5f2fc]"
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
                <Loader2 className="animate-spin text-[#7656d6]" />
                <span className="ml-3 text-[#77738c]">
                  Loading resources...
                </span>
              </div>
            ) : materials.length === 0 ? (
              <div className="p-12 text-center">
                <BookOpen className="mx-auto text-[#9690a8]" size={36} />
                <h4 className="mt-4 font-semibold text-[#292342]">
                  No Learning Materials Yet
                </h4>
                <p className="mt-2 text-sm text-[#77738c]">
                  Add your first study resource for this topic.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#eeeaf5]">
                {materials.map((material) => {
                  const Icon = getMaterialIcon(material.type);
                  const resourceUrl = getResourceUrl(material);

                  return (
                    <div
                      key={material._id}
                      className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-[#faf8ff]"
                    >
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="rounded-xl bg-[#eee9ff] p-3">
                          <Icon className="text-[#7656d6]" size={23} />
                        </div>

                        <div className="min-w-0">
                          <h4 className="font-semibold text-[#292342]">
                            {material.title}
                          </h4>

                          <p className="mt-1 text-sm text-[#77738c]">
                            {material.description || "No description"}
                          </p>

                          <p className="mt-2 text-xs uppercase text-[#9690a8]">
                            {material.type} · Order {material.order}
                          </p>

                          {material.fileName && (
                            <p className="mt-1 text-xs text-[#7656d6]">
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
                            className="rounded-lg border border-[#e9e3f5] p-2 text-[#7656d6] hover:bg-[#eee9ff]"
                            title="Open resource"
                          >
                            <ExternalLink size={17} />
                          </a>
                        )}

                        <button
                          onClick={() => handleDeleteMaterial(material._id)}
                          className="rounded-lg border border-[#f4cbd2] p-2 text-[#d94b62] hover:bg-[#fff0f2]"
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
