
import { useCallback, useEffect, useState } from "react";
import {
  Sparkles,
  LogOut,
  Users,
  GraduationCap,
  BookOpen,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  LayoutDashboard,
  Search
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import AdminQuestionApprovals from "../components/AdminQuestionApprovals";

const initialCourseForm = {
  title: "",
  description: "",
  category: "",
  difficulty: "Beginner",
  thumbnail: "",
  status: "draft"
};

const cardStyle =
  "rounded-2xl border border-[#ebe6f5] bg-white shadow-[0_5px_24px_rgba(55,35,100,0.045)]";

const inputStyle =
  "w-full rounded-xl border border-[#e5e0ef] bg-white px-4 py-3 text-sm text-[#302944] outline-none transition focus:border-[#9879e8] focus:ring-4 focus:ring-[#9879e8]/10";

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [students, setStudents] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [courseSaving, setCourseSaving] = useState(false);
  const [courseActionId, setCourseActionId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [courseForm, setCourseForm] = useState(initialCourseForm);

  const [studentSearch, setStudentSearch] = useState("");
  const [instructorSearch, setInstructorSearch] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        adminResponse,
        studentResponse,
        instructorResponse,
        courseResponse
      ] = await Promise.all([
        API.get("/auth/me"),
        API.get("/users/students"),
        API.get("/users/instructors"),
        API.get("/courses")
      ]);

      if (adminResponse.data.user.role !== "admin") {
        setError("Admin access required.");
        return;
      }

      setAdmin(adminResponse.data.user);
      setStudents(studentResponse.data.students || []);
      setInstructors(instructorResponse.data.instructors || []);
      setCourses(courseResponse.data.courses || []);
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard."
      );

      if (err.response?.status === 401) {
        logout();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleStatusChange = async (userId, currentStatus) => {
    try {
      setUpdatingId(userId);
      setError("");
      setSuccess("");

      const response = await API.patch(
        `/users/${userId}/status`,
        { isActive: !currentStatus }
      );

      const updatedUser = response.data.user;

      if (updatedUser.role === "student") {
        setStudents((current) =>
          current.map((student) =>
            student._id === userId ? updatedUser : student
          )
        );
      }

      if (updatedUser.role === "instructor") {
        setInstructors((current) =>
          current.map((instructor) =>
            instructor._id === userId ? updatedUser : instructor
          )
        );
      }

      setSuccess(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update account status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const openCreateForm = () => {
    setEditingCourseId(null);
    setCourseForm(initialCourseForm);
    setShowCourseForm(true);
    setError("");
    setSuccess("");
  };

  const openEditForm = (course) => {
    setEditingCourseId(course._id);

    setCourseForm({
      title: course.title || "",
      description: course.description || "",
      category: course.category || "",
      difficulty: course.difficulty || "Beginner",
      thumbnail: course.thumbnail || "",
      status: course.status || "draft"
    });

    setShowCourseForm(true);
    setError("");
    setSuccess("");
  };

  const closeCourseForm = () => {
    setShowCourseForm(false);
    setEditingCourseId(null);
    setCourseForm(initialCourseForm);
  };

  const handleCourseInput = (event) => {
    const { name, value } = event.target;

    setCourseForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleCourseSubmit = async (event) => {
    event.preventDefault();

    try {
      setCourseSaving(true);
      setError("");
      setSuccess("");

      let response;

      if (editingCourseId) {
        response = await API.put(
          `/courses/${editingCourseId}`,
          courseForm
        );
      } else {
        response = await API.post("/courses", courseForm);
      }

      setSuccess(response.data.message);
      closeCourseForm();
      await loadDashboard();
    } catch (err) {
      console.error("Course save error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to save course."
      );
    } finally {
      setCourseSaving(false);
    }
  };

  const handleCourseStatus = async (course) => {
    const newStatus =
      course.status === "published" ? "draft" : "published";

    try {
      setCourseActionId(course._id);
      setError("");
      setSuccess("");

      const response = await API.put(
        `/courses/${course._id}`,
        { status: newStatus }
      );

      setCourses((current) =>
        current.map((item) =>
          item._id === course._id
            ? response.data.course
            : item
        )
      );

      setSuccess(
        newStatus === "published"
          ? "Course published successfully."
          : "Course moved to draft successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update course status."
      );
    } finally {
      setCourseActionId("");
    }
  };

  const handleDeleteCourse = async (course) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"?`
    );

    if (!confirmed) return;

    try {
      setCourseActionId(course._id);
      setError("");
      setSuccess("");

      const response = await API.delete(
        `/courses/${course._id}`
      );

      setCourses((current) =>
        current.filter((item) => item._id !== course._id)
      );

      setSuccess(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete course."
      );
    } finally {
      setCourseActionId("");
    }
  };

  const activeStudents = students.filter(
    (student) => student.isActive
  ).length;

  const activeInstructors = instructors.filter(
    (instructor) => instructor.isActive
  ).length;

  const statCards = [
    {
      title: "Total Students",
      value: students.length,
      icon: Users,
      color: "text-violet-600",
      background: "bg-violet-50"
    },
    {
      title: "Total Instructors",
      value: instructors.length,
      icon: GraduationCap,
      color: "text-blue-600",
      background: "bg-blue-50"
    },
    {
      title: "Active Students",
      value: activeStudents,
      icon: CheckCircle2,
      color: "text-emerald-600",
      background: "bg-emerald-50"
    },
    {
      title: "Active Instructors",
      value: activeInstructors,
      icon: ShieldCheck,
      color: "text-amber-600",
      background: "bg-amber-50"
    }
  ];

  const renderUserTable = (users, type, search) => {
    const filteredUsers = users.filter((item) => {
      const query = search.toLowerCase();

      return (
        (item.name || "").toLowerCase().includes(query) ||
        (item.email || "").toLowerCase().includes(query)
      );
    });

    return (
      <>
        <div className="border-b border-[#f0edf6] p-4">
          <div className="relative max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a39bb5]"
            />
            <input
              value={search === undefined ? "" : search}
              onChange={(event) =>
                type === "Students"
                  ? setStudentSearch(event.target.value)
                  : setInstructorSearch(event.target.value)
              }
              placeholder={`Search ${type.toLowerCase()}...`}
              className={`${inputStyle} pl-10`}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-[#f8f6fc] text-[#746b89]">
              <tr>
                {["Name", "Email", "Status", "Joined", "Action"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="px-6 py-4 font-semibold"
                    >
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f0edf6]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-[#89829b]"
                  >
                    No {type.toLowerCase()} found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-[#faf9fd]"
                  >
                    <td className="px-6 py-4 font-semibold text-[#302944]">
                      {item.name}
                    </td>

                    <td className="px-6 py-4 text-[#777087]">
                      {item.email}
                    </td>

                    <td className="px-6 py-4">
                      {item.isActive ? (
                        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-[#89829b]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(item._id, item.isActive)
                        }
                        disabled={updatingId === item._id}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                          item.isActive
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {updatingId === item._id
                          ? "Updating..."
                          : item.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f6fc] text-[#302944]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#ebe6f5] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-500 text-white shadow-lg shadow-violet-200">
              <Sparkles size={23} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#302944]">
                Lumora <span className="text-violet-600">AI</span>
              </h1>
              <p className="text-[11px] font-medium tracking-[0.15em] text-[#9991a9]">
                LEARNING INTELLIGENCE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-[#e9e4f1] bg-white px-4 py-2.5 text-sm font-semibold text-[#625a75] transition hover:border-violet-200 hover:bg-violet-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-8 md:px-8 md:py-10">
        {/* Welcome */}
        <section className="relative mb-9 overflow-hidden rounded-3xl bg-gradient-to-r from-[#7656d6] via-[#8869df] to-[#a18ae9] p-7 text-white shadow-xl shadow-violet-200/60 md:p-10">
          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 right-52 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wider text-violet-100">
              <LayoutDashboard size={17} />
              ADMINISTRATION PANEL
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Welcome back, {admin?.name || user?.name || "Admin"}!
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-violet-100 md:text-base">
              Manage your learning platform, monitor users and organize
              courses from one central workspace.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-medium backdrop-blur">
                <ShieldCheck size={16} />
                Administrator
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-medium backdrop-blur">
                <CheckCircle2 size={16} />
                Secure session
              </span>
            </div>
          </div>
        </section>

        {/* Account information */}
        <section className={`${cardStyle} mb-8 p-6`}>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h3 className="font-bold text-[#302944]">
                Admin Authentication
              </h3>
              <p className="text-xs text-emerald-700">
                Admin account securely authenticated.
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-t border-[#f0edf6] pt-5 text-sm sm:grid-cols-3">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#a099ae]">
                Name
              </p>
              <p className="font-semibold text-[#403852]">
                {admin?.name || "Loading..."}
              </p>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#a099ae]">
                Email
              </p>
              <p className="font-semibold text-[#403852]">
                {admin?.email || "Loading..."}
              </p>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#a099ae]">
                Role
              </p>
              <p className="font-semibold capitalize text-violet-700">
                {admin?.role || "Loading..."}
              </p>
            </div>
          </div>
        </section>

        {/* Notifications */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={20} />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className={`${cardStyle} flex min-h-56 items-center justify-center`}>
            <Loader2 className="animate-spin text-violet-600" size={30} />
            <span className="ml-3 text-sm font-medium text-[#777087]">
              Loading admin dashboard...
            </span>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <section className="mb-10">
              <div className="mb-5">
                <p className="text-xs font-bold tracking-[0.18em] text-violet-600">
                  PLATFORM OVERVIEW
                </p>
                <h3 className="mt-2 text-2xl font-extrabold text-[#302944]">
                  Dashboard Statistics
                </h3>
                <p className="mt-1 text-sm text-[#89829b]">
                  A quick overview of your learning community.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className={`${cardStyle} group p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-100`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.background} ${stat.color}`}>
                          <Icon size={24} />
                        </div>
                        <span className="text-xs font-medium text-[#aaa3b8]">
                          OVERVIEW
                        </span>
                      </div>

                      <p className="mt-6 text-3xl font-extrabold tracking-tight text-[#302944]">
                        {stat.value}
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#89829b]">
                        {stat.title}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Question Approvals */}
            <section className="mb-10">
              <AdminQuestionApprovals />
            </section>

            {/* Student Management */}
            <section className={`${cardStyle} mb-10 overflow-hidden`}>
              <div className="flex items-center gap-4 border-b border-[#f0edf6] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <Users size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#302944]">
                    Student Management
                  </h3>
                  <p className="mt-1 text-sm text-[#89829b]">
                    View, search and manage student accounts.
                  </p>
                </div>
              </div>

              {renderUserTable(
                students,
                "Students",
                studentSearch
              )}
            </section>

            {/* Instructor Management */}
            <section className={`${cardStyle} mb-10 overflow-hidden`}>
              <div className="flex items-center gap-4 border-b border-[#f0edf6] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <GraduationCap size={25} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#302944]">
                    Instructor Management
                  </h3>
                  <p className="mt-1 text-sm text-[#89829b]">
                    View, search and manage instructor accounts.
                  </p>
                </div>
              </div>

              {renderUserTable(
                instructors,
                "Instructors",
                instructorSearch
              )}
            </section>

            {/* Course Management */}
            <section className={`${cardStyle} overflow-hidden`}>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0edf6] p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                    <BookOpen size={25} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#302944]">
                      Course Management
                    </h3>
                    <p className="mt-1 text-sm text-[#89829b]">
                      Create, edit, publish and manage platform courses.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={openCreateForm}
                  className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
                >
                  <Plus size={18} />
                  Add Course
                </button>
              </div>

              {/* Course Form */}
              {showCourseForm && (
                <div className="border-b border-[#ebe6f5] bg-[#faf9fd] p-6 md:p-8">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold tracking-widest text-violet-600">
                        COURSE DETAILS
                      </p>
                      <h4 className="mt-1 text-xl font-bold text-[#302944]">
                        {editingCourseId
                          ? "Edit Course"
                          : "Create New Course"}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={closeCourseForm}
                      className="rounded-xl p-2 text-[#89829b] transition hover:bg-violet-100 hover:text-violet-700"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <form
                    onSubmit={handleCourseSubmit}
                    className="grid gap-5 md:grid-cols-2"
                  >
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-semibold text-[#514966]">
                        Course Title *
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={courseForm.title}
                        onChange={handleCourseInput}
                        required
                        minLength={3}
                        maxLength={120}
                        placeholder="Example: HTML Fundamentals"
                        className={inputStyle}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-semibold text-[#514966]">
                        Description *
                      </label>
                      <textarea
                        name="description"
                        value={courseForm.description}
                        onChange={handleCourseInput}
                        required
                        maxLength={2000}
                        rows={4}
                        placeholder="Describe what students will learn..."
                        className={inputStyle}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#514966]">
                        Category *
                      </label>
                      <input
                        type="text"
                        name="category"
                        value={courseForm.category}
                        onChange={handleCourseInput}
                        required
                        placeholder="Example: Web Development"
                        className={inputStyle}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#514966]">
                        Difficulty
                      </label>
                      <select
                        name="difficulty"
                        value={courseForm.difficulty}
                        onChange={handleCourseInput}
                        className={inputStyle}
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#514966]">
                        Thumbnail URL
                      </label>
                      <input
                        type="url"
                        name="thumbnail"
                        value={courseForm.thumbnail}
                        onChange={handleCourseInput}
                        placeholder="https://example.com/image.jpg"
                        className={inputStyle}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#514966]">
                        Course Status
                      </label>
                      <select
                        name="status"
                        value={courseForm.status}
                        onChange={handleCourseInput}
                        className={inputStyle}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2 md:col-span-2">
                      <button
                        type="submit"
                        disabled={courseSaving}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:opacity-50"
                      >
                        {courseSaving ? (
                          <Loader2 className="animate-spin" size={18} />
                        ) : (
                          <Save size={18} />
                        )}

                        {courseSaving
                          ? "Saving..."
                          : editingCourseId
                          ? "Update Course"
                          : "Create Course"}
                      </button>

                      <button
                        type="button"
                        onClick={closeCourseForm}
                        disabled={courseSaving}
                        className="rounded-xl border border-[#e5e0ef] bg-white px-6 py-3 text-sm font-semibold text-[#625a75] transition hover:bg-[#f4f1fa]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Course Statistics */}
              <div className="grid gap-4 border-b border-[#f0edf6] bg-[#fcfbfe] p-6 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#eee9f6] bg-white p-5">
                  <p className="text-2xl font-extrabold text-[#302944]">
                    {courses.length}
                  </p>
                  <p className="mt-1 text-sm text-[#89829b]">
                    Total Courses
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
                  <p className="text-2xl font-extrabold text-emerald-700">
                    {courses.filter(
                      (course) => course.status === "published"
                    ).length}
                  </p>
                  <p className="mt-1 text-sm text-emerald-700/70">
                    Published Courses
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5">
                  <p className="text-2xl font-extrabold text-amber-700">
                    {courses.filter(
                      (course) => course.status === "draft"
                    ).length}
                  </p>
                  <p className="mt-1 text-sm text-amber-700/70">
                    Draft Courses
                  </p>
                </div>
              </div>

              {/* Course Table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-[#f8f6fc] text-[#746b89]">
                    <tr>
                      {[
                        "Course",
                        "Category",
                        "Difficulty",
                        "Instructor",
                        "Status",
                        "Actions"
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-6 py-4 font-semibold"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#f0edf6]">
                    {courses.length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-6 py-12 text-center text-[#89829b]"
                        >
                          No courses found. Click "Add Course" to create your first course.
                        </td>
                      </tr>
                    ) : (
                      courses.map((course) => (
                        <tr
                          key={course._id}
                          className="transition hover:bg-[#faf9fd]"
                        >
                          <td className="px-6 py-4">
                            <p className="font-bold text-[#302944]">
                              {course.title}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-[#89829b]">
                              {course.description}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-[#625a75]">
                            {course.category}
                          </td>

                          <td className="px-6 py-4 text-[#625a75]">
                            {course.difficulty}
                          </td>

                          <td className="px-6 py-4 text-[#777087]">
                            {course.instructor?.name || "Admin"}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                                course.status === "published"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : course.status === "archived"
                                  ? "bg-slate-100 text-slate-600"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {course.status}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditForm(course)}
                                disabled={courseActionId === course._id}
                                title="Edit course"
                                className="rounded-lg bg-blue-50 p-2.5 text-blue-600 transition hover:bg-blue-100 disabled:opacity-50"
                              >
                                <Pencil size={16} />
                              </button>

                              {course.status !== "archived" && (
                                <button
                                  type="button"
                                  onClick={() => handleCourseStatus(course)}
                                  disabled={courseActionId === course._id}
                                  title={
                                    course.status === "published"
                                      ? "Move to draft"
                                      : "Publish course"
                                  }
                                  className="rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                                >
                                  {courseActionId === course._id
                                    ? "..."
                                    : course.status === "published"
                                    ? "Unpublish"
                                    : "Publish"}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteCourse(course)}
                                disabled={courseActionId === course._id}
                                title="Delete course"
                                className="rounded-lg bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer className="py-8 text-center text-xs text-[#aaa3b8]">
          © {new Date().getFullYear()} Lumora AI · Learning Intelligence Platform
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
