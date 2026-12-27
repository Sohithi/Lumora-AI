import { useCallback, useEffect, useState } from "react";
import {
  Sparkles, LogOut, Users, GraduationCap, BookOpen, RefreshCw,
  Loader2, AlertCircle, CheckCircle2, ShieldCheck, Plus, Pencil,
  Trash2, X, Save, LayoutDashboard, Search, Activity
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
  "rounded-2xl border border-violet-300/10 bg-[#141426]/80 shadow-[0_12px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl";

const inputStyle =
  "w-full rounded-xl border border-violet-300/15 bg-[#0d0e1d] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/10";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/30 transition hover:-translate-y-0.5 hover:shadow-violet-500/20 disabled:opacity-50";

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
      color: "text-violet-300",
      glow: "bg-violet-500/15",
      border: "hover:border-violet-400/30"
    },
    {
      title: "Total Instructors",
      value: instructors.length,
      icon: GraduationCap,
      color: "text-sky-300",
      glow: "bg-sky-500/15",
      border: "hover:border-sky-400/30"
    },
    {
      title: "Active Students",
      value: activeStudents,
      icon: CheckCircle2,
      color: "text-emerald-300",
      glow: "bg-emerald-500/15",
      border: "hover:border-emerald-400/30"
    },
    {
      title: "Active Instructors",
      value: activeInstructors,
      icon: ShieldCheck,
      color: "text-amber-300",
      glow: "bg-amber-500/15",
      border: "hover:border-amber-400/30"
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
        <div className="border-b border-white/5 p-5">
          <div className="relative max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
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
            <thead className="bg-[#1b1a31] text-slate-400">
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

            <tbody className="divide-y divide-white/5">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No {type.toLowerCase()} found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-violet-500/[0.04]"
                  >
                    <td className="px-6 py-4 font-semibold text-slate-100">
                      {item.name}
                    </td>

                    <td className="px-6 py-4 text-slate-400">
                      {item.email}
                    </td>

                    <td className="px-6 py-4">
                      {item.isActive ? (
                        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/15 bg-rose-400/10 px-3 py-1 text-xs font-semibold text-rose-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(item._id, item.isActive)
                        }
                        disabled={updatingId === item._id}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                          item.isActive
                            ? "border-rose-400/20 bg-rose-400/10 text-rose-300 hover:bg-rose-400/20"
                            : "border-emerald-400/20 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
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
    <div className="relative min-h-screen overflow-hidden bg-[#080914] text-[#f4f0ff]">
      {/* Ambient background lighting */}
      <div className="pointer-events-none fixed -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/10 blur-[130px]" />
      <div className="pointer-events-none fixed -right-40 top-40 h-96 w-96 rounded-full bg-cyan-500/[0.07] blur-[130px]" />
      <div className="pointer-events-none fixed bottom-0 left-1/3 h-80 w-80 rounded-full bg-fuchsia-600/[0.06] blur-[130px]" />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-violet-300/10 bg-[#0b0c18]/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-purple-600 to-fuchsia-500 shadow-lg shadow-violet-900/40">
              <div className="absolute inset-0 rounded-2xl bg-white/10" />
              <Sparkles size={24} className="relative text-white" />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                Lumora <span className="text-violet-400">AI</span>
              </h1>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-500">
                LEARNING INTELLIGENCE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-violet-300/10 bg-white/[0.03] px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
              <span className="text-xs text-slate-400">System online</span>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-white"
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
              className="flex items-center gap-2 rounded-xl border border-rose-400/15 bg-rose-400/10 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-400/20"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1500px] px-5 py-8 md:px-8 md:py-10">
        {/* Welcome section */}
        <section className="relative mb-9 overflow-hidden rounded-[28px] border border-violet-300/20 bg-gradient-to-br from-[#21143f] via-[#17162f] to-[#101c32] p-7 shadow-[0_20px_70px_rgba(91,33,182,0.16)] md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[40px] border-violet-300/[0.06]" />
          <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-violet-500/20 blur-[90px]" />
          <div className="pointer-events-none absolute right-10 top-10 h-40 w-40 rounded-full bg-cyan-400/10 blur-[70px]" />

          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-4 py-2 text-xs font-bold tracking-[0.15em] text-violet-200">
              <LayoutDashboard size={15} />
              ADMINISTRATION PANEL
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Welcome back, {admin?.name || user?.name || "Admin"}!
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 md:text-base">
              Manage your learning platform, monitor users and organize
              courses from one central workspace.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-4 py-2 font-medium text-violet-100 backdrop-blur">
                <ShieldCheck size={16} />
                Administrator
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-4 py-2 font-medium text-emerald-200 backdrop-blur">
                <CheckCircle2 size={16} />
                Secure session
              </span>
            </div>
          </div>
        </section>

        {/* Account information */}
        <section className={`${cardStyle} mb-8 p-6`}>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-400/10 text-emerald-300">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h3 className="font-bold text-white">
                Admin Authentication
              </h3>
              <p className="text-xs text-emerald-300">
                Admin account securely authenticated.
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-t border-white/5 pt-5 text-sm sm:grid-cols-3">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                Name
              </p>
              <p className="font-semibold text-slate-200">
                {admin?.name || "Loading..."}
              </p>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                Email
              </p>
              <p className="font-semibold text-slate-200">
                {admin?.email || "Loading..."}
              </p>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                Role
              </p>
              <p className="font-semibold capitalize text-violet-300">
                {admin?.role || "Loading..."}
              </p>
            </div>
          </div>
        </section>

        {/* Notifications */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-200">
            <CheckCircle2 size={20} />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className={`${cardStyle} flex min-h-56 items-center justify-center`}>
            <Loader2 className="animate-spin text-violet-400" size={30} />
            <span className="ml-3 text-sm font-medium text-slate-400">
              Loading admin dashboard...
            </span>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <section className="mb-10">
              <div className="mb-5">
                <p className="text-xs font-bold tracking-[0.2em] text-violet-400">
                  PLATFORM OVERVIEW
                </p>
                <h3 className="mt-2 text-2xl font-extrabold text-white">
                  Dashboard Statistics
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  A quick overview of your learning community.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className={`${cardStyle} ${stat.border} group p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_45px_rgba(139,92,246,0.10)]`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.glow} ${stat.color}`}>
                          <Icon size={24} />
                        </div>
                        <Activity size={18} className="text-slate-600" />
                      </div>

                      <p className="mt-6 text-3xl font-extrabold tracking-tight text-white">
                        {stat.value}
                      </p>

                      <p className="mt-1 text-sm font-medium text-slate-400">
                        {stat.title}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Question approvals */}
            <section className="mb-10">
              <AdminQuestionApprovals />
            </section>

            {/* Student management */}
            <section className={`${cardStyle} mb-10 overflow-hidden`}>
              <div className="flex items-center gap-4 border-b border-white/5 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                  <Users size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Student Management
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    View, search and manage student accounts.
                  </p>
                </div>
              </div>

              {renderUserTable(students, "Students", studentSearch)}
            </section>

            {/* Instructor management */}
            <section className={`${cardStyle} mb-10 overflow-hidden`}>
              <div className="flex items-center gap-4 border-b border-white/5 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-300">
                  <GraduationCap size={25} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Instructor Management
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    View, search and manage instructor accounts.
                  </p>
                </div>
              </div>

              {renderUserTable(instructors, "Instructors", instructorSearch)}
            </section>

            {/* Course management */}
            <section className={`${cardStyle} overflow-hidden`}>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
                    <BookOpen size={25} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      Course Management
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Create, edit, publish and manage platform courses.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={openCreateForm}
                  className={primaryButton}
                >
                  <Plus size={18} />
                  Add Course
                </button>
              </div>

              {/* Course form */}
              {showCourseForm && (
                <div className="border-b border-white/5 bg-[#101122] p-6 md:p-8">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold tracking-widest text-violet-400">
                        COURSE DETAILS
                      </p>
                      <h4 className="mt-1 text-xl font-bold text-white">
                        {editingCourseId ? "Edit Course" : "Create New Course"}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={closeCourseForm}
                      className="rounded-xl p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <form
                    onSubmit={handleCourseSubmit}
                    className="grid gap-5 md:grid-cols-2"
                  >
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-semibold text-slate-300">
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
                      <label className="mb-2 block text-sm font-semibold text-slate-300">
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
                      <label className="mb-2 block text-sm font-semibold text-slate-300">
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
                      <label className="mb-2 block text-sm font-semibold text-slate-300">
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
                      <label className="mb-2 block text-sm font-semibold text-slate-300">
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
                      <label className="mb-2 block text-sm font-semibold text-slate-300">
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
                        className={primaryButton}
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
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.08]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Course statistics */}
              <div className="grid gap-4 border-b border-white/5 bg-white/[0.015] p-6 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
                  <p className="text-2xl font-extrabold text-white">
                    {courses.length}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Total Courses
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.05] p-5">
                  <p className="text-2xl font-extrabold text-emerald-300">
                    {courses.filter(
                      (course) => course.status === "published"
                    ).length}
                  </p>
                  <p className="mt-1 text-sm text-emerald-300/70">
                    Published Courses
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-400/10 bg-amber-400/[0.05] p-5">
                  <p className="text-2xl font-extrabold text-amber-300">
                    {courses.filter(
                      (course) => course.status === "draft"
                    ).length}
                  </p>
                  <p className="mt-1 text-sm text-amber-300/70">
                    Draft Courses
                  </p>
                </div>
              </div>

              {/* Course table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-[#1b1a31] text-slate-400">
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

                  <tbody className="divide-y divide-white/5">
                    {courses.length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-6 py-12 text-center text-slate-500"
                        >
                          No courses found. Click "Add Course" to create your first course.
                        </td>
                      </tr>
                    ) : (
                      courses.map((course) => (
                        <tr
                          key={course._id}
                          className="transition hover:bg-violet-500/[0.04]"
                        >
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-100">
                              {course.title}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                              {course.description}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-slate-300">
                            {course.category}
                          </td>

                          <td className="px-6 py-4 text-slate-300">
                            {course.difficulty}
                          </td>

                          <td className="px-6 py-4 text-slate-400">
                            {course.instructor?.name || "Admin"}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${
                                course.status === "published"
                                  ? "border-emerald-400/15 bg-emerald-400/10 text-emerald-300"
                                  : course.status === "archived"
                                  ? "border-slate-400/15 bg-slate-400/10 text-slate-300"
                                  : "border-amber-400/15 bg-amber-400/10 text-amber-300"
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
                                className="rounded-lg border border-sky-400/15 bg-sky-400/10 p-2.5 text-sky-300 transition hover:bg-sky-400/20 disabled:opacity-50"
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
                                  className="rounded-lg border border-emerald-400/15 bg-emerald-400/10 px-3 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-400/20 disabled:opacity-50"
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
                                className="rounded-lg border border-rose-400/15 bg-rose-400/10 p-2.5 text-rose-300 transition hover:bg-rose-400/20 disabled:opacity-50"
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

        <footer className="py-8 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} Lumora AI · Learning Intelligence Platform
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;