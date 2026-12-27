
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import {
  BookOpen,
  Clock,
  PlayCircle,
  GraduationCap,
  PlusCircle,
  CheckCircle,
  Sparkles,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  Layers3,
  Compass
} from "lucide-react";

const MyCourses = () => {
  const navigate = useNavigate();

  const [enrollments, setEnrollments] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCourses = async () => {
    try {
      setError("");

      const [enrollmentResponse, courseResponse] =
        await Promise.all([
          API.get("/enrollments/my"),
          API.get("/courses")
        ]);

      setEnrollments(enrollmentResponse.data.enrollments || []);
      setAvailableCourses(courseResponse.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const enrolledCourseIds = new Set(
    enrollments
      .filter((item) => item.course?._id)
      .map((item) => item.course._id.toString())
  );

  const coursesToExplore = availableCourses.filter(
    (course) => !enrolledCourseIds.has(course._id.toString())
  );

  const handleEnroll = async (courseId) => {
    try {
      setEnrollingId(courseId);
      setError("");
      setSuccess("");

      const response = await API.post("/enrollments", {
        courseId
      });

      setSuccess(
        response.data.message ||
        "Successfully enrolled in the course!"
      );

      await fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to enroll in this course."
      );
    } finally {
      setEnrollingId(null);
    }
  };

  const totalProgress = enrollments.length
    ? Math.round(
        enrollments.reduce(
          (sum, item) => sum + (Number(item.progress) || 0),
          0
        ) / enrollments.length
      )
    : 0;

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#080914] text-slate-400">
        <div className="text-center">
          <Loader2 size={36} className="mx-auto animate-spin text-violet-400" />
          <p className="mt-4 text-sm">Loading your courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] p-5 text-slate-100 md:p-8 lg:p-10">

      {/* Ambient Background */}
      <div className="pointer-events-none absolute -left-40 top-0 h-[450px] w-[450px] rounded-full bg-violet-600/[0.10] blur-[130px]" />
      <div className="pointer-events-none absolute right-0 top-[450px] h-[450px] w-[450px] rounded-full bg-cyan-500/[0.06] blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-fuchsia-500/[0.04] blur-[120px]" />

      <div className="relative z-10 space-y-10">

        {/* Hero */}
        <header className="relative overflow-hidden rounded-[28px] border border-violet-400/20 bg-gradient-to-br from-[#27194f] via-[#191832] to-[#101827] p-7 shadow-[0_20px_60px_rgba(91,55,180,0.15)] md:p-10">

          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-violet-500/[0.17] blur-[90px]" />
          <div className="pointer-events-none absolute bottom-0 right-1/3 h-48 w-48 rounded-full bg-cyan-400/[0.09] blur-[80px]" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">

            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-violet-200">
                <Sparkles size={13} />
                YOUR LEARNING SPACE
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white md:text-5xl">
                My Courses
                <span className="block mt-2 bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
                  Your journey. Your growth.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300/75 md:text-base">
                Continue your learning journey with Lumora AI.
                Discover new skills, explore knowledge and turn your
                learning goals into achievements.
              </p>
            </div>

            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center self-center lg:mr-8">
              <div className="absolute inset-0 rounded-full border border-violet-300/20 bg-violet-400/[0.06] shadow-[0_0_55px_rgba(139,92,246,0.16)]" />
              <div className="absolute inset-3 rounded-full border border-dashed border-violet-300/25" />
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-300/20 bg-gradient-to-br from-violet-400/20 to-cyan-400/10">
                <GraduationCap size={42} className="text-violet-200" />
              </div>
              <Sparkles size={20} className="absolute right-1 top-5 text-cyan-200" />
              <Sparkles size={15} className="absolute bottom-4 left-2 text-fuchsia-300" />
            </div>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">

          <SummaryCard
            icon={BookOpen}
            label="Enrolled Courses"
            value={enrollments.length}
            color="violet"
            description="Your active learning library"
          />

          <SummaryCard
            icon={Compass}
            label="Explore Courses"
            value={coursesToExplore.length}
            color="cyan"
            description="New learning opportunities"
          />

          <SummaryCard
            icon={Layers3}
            label="Average Progress"
            value={`${totalProgress}%`}
            color="pink"
            description="Across your enrolled courses"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/[0.08] p-4 text-sm text-rose-300">
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.08] p-4 text-sm text-emerald-300">
            <CheckCircle size={19} className="shrink-0" />
            {success}
          </div>
        )}

        {/* Enrolled Courses */}
        <section className="space-y-6">

          <SectionHeading
            icon={GraduationCap}
            title="Enrolled Courses"
            subtitle="Pick up where you left off and keep moving forward."
            count={enrollments.length}
            color="violet"
          />

          {enrollments.filter((item) => item.course).length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Your learning journey starts here"
              description="You haven't enrolled in any courses yet. Explore the available courses below and find something exciting to learn."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {enrollments
                .filter((item) => item.course)
                .map((enrollment, index) => (
                  <div
                    key={enrollment._id}
                    className="group overflow-hidden rounded-[24px] border border-white/[0.07] bg-gradient-to-br from-[#17172d] via-[#131326] to-[#10101e] shadow-[0_12px_35px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-[0_18px_45px_rgba(139,92,246,0.12)]"
                  >

                    <div className="relative flex h-40 items-center justify-center overflow-hidden border-b border-white/[0.06] bg-gradient-to-br from-[#38236f] via-[#292052] to-[#14253b]">

                      <div className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-violet-400/20 blur-3xl" />
                      <div className="absolute -bottom-14 right-0 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />

                      <div className="relative flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/15 bg-white/[0.08] shadow-[0_0_45px_rgba(167,139,250,0.18)] backdrop-blur-xl transition duration-500 group-hover:scale-110 group-hover:rotate-3">
                        <GraduationCap size={47} className="text-violet-100" />
                      </div>

                      <Sparkles size={22} className="absolute right-6 top-6 text-violet-200/60" />
                      <span className="absolute bottom-4 left-5 text-[10px] font-bold tracking-[0.2em] text-violet-100/60">
                        LUMORA LEARNING
                      </span>
                      <span className="absolute right-5 bottom-4 text-xs font-bold text-white/40">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="space-y-5 p-5">

                      <div>
                        <span className="inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold text-violet-300">
                          {enrollment.course.category}
                        </span>

                        <h3 className="mt-3 text-lg font-bold leading-snug text-white transition-colors group-hover:text-violet-200">
                          {enrollment.course.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-slate-400">
                          {enrollment.course.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-xs text-slate-400">
                          <Clock size={15} className="text-cyan-300" />
                          {enrollment.course.difficulty}
                        </span>

                        <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] capitalize text-slate-300">
                          {enrollment.status}
                        </span>
                      </div>

                      <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] p-4">
                        <div className="mb-3 flex items-center justify-between text-sm">
                          <span className="text-slate-400">Learning progress</span>
                          <span className="font-bold text-violet-300">
                            {enrollment.progress}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-600 via-purple-500 to-cyan-400 shadow-[0_0_15px_rgba(139,92,246,0.35)] transition-all duration-700"
                            style={{
                              width: `${enrollment.progress}%`
                            }}
                          />
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          navigate(`/courses/${enrollment.course._id}`)
                        }
                        className="group/button flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-[0_6px_22px_rgba(109,40,217,0.18)] transition-all hover:from-violet-500 hover:to-indigo-500 hover:shadow-[0_8px_25px_rgba(139,92,246,0.3)]"
                      >
                        <PlayCircle size={18} />
                        Continue Learning
                        <ArrowUpRight size={16} className="transition-transform group-hover/button:-translate-y-0.5 group-hover/button:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* Available Courses */}
        <section className="space-y-6">

          <SectionHeading
            icon={Compass}
            title="Explore Courses"
            subtitle="Discover something new and expand your knowledge."
            count={coursesToExplore.length}
            color="cyan"
          />

          {coursesToExplore.length === 0 ? (
            <EmptyState
              icon={CheckCircle}
              title="You're all caught up!"
              description="There are no new courses available right now. Keep making progress with your enrolled courses."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {coursesToExplore.map((course, index) => (
                <div
                  key={course._id}
                  className="group overflow-hidden rounded-[24px] border border-white/[0.07] bg-gradient-to-br from-[#17172d] via-[#131326] to-[#10101e] shadow-[0_12px_35px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-[0_18px_45px_rgba(56,189,248,0.09)]"
                >

                  <div className="relative flex h-40 items-center justify-center overflow-hidden border-b border-white/[0.06] bg-gradient-to-br from-[#153d59] via-[#25224f] to-[#34215c]">

                    <div className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-cyan-400/15 blur-3xl" />
                    <div className="absolute -bottom-14 right-0 h-40 w-40 rounded-full bg-violet-400/15 blur-3xl" />

                    <div className="relative flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/15 bg-white/[0.08] shadow-[0_0_45px_rgba(56,189,248,0.15)] backdrop-blur-xl transition duration-500 group-hover:scale-110 group-hover:-rotate-3">
                      <BookOpen size={43} className="text-cyan-100" />
                    </div>

                    <Sparkles size={22} className="absolute right-6 top-6 text-cyan-200/60" />
                    <span className="absolute bottom-4 left-5 text-[10px] font-bold tracking-[0.2em] text-cyan-100/60">
                      DISCOVER
                    </span>
                    <span className="absolute right-5 bottom-4 text-xs font-bold text-white/40">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="space-y-5 p-5">

                    <div>
                      <span className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
                        {course.category}
                      </span>

                      <h3 className="mt-3 text-lg font-bold leading-snug text-white transition-colors group-hover:text-cyan-200">
                        {course.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-slate-400">
                        {course.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs text-slate-400">
                        <Clock size={15} className="text-cyan-300" />
                        {course.difficulty}
                      </span>

                      <span className="max-w-[50%] truncate text-xs text-slate-500">
                        {course.instructor?.name || "Lumora Instructor"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleEnroll(course._id)}
                      disabled={enrollingId === course._id}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 py-3.5 text-sm font-bold text-cyan-200 transition-all hover:border-cyan-400/40 hover:from-cyan-500/20 hover:to-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {enrollingId === course._id ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <PlusCircle size={18} />
                      )}

                      {enrollingId === course._id
                        ? "Enrolling..."
                        : "Enroll Now"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

function SummaryCard({ icon: Icon, label, value, color, description }) {
  const styles = {
    violet: {
      icon: "border-violet-400/20 bg-violet-500/10 text-violet-300",
      glow: "group-hover:border-violet-400/30",
      value: "text-violet-200"
    },
    cyan: {
      icon: "border-cyan-400/20 bg-cyan-500/10 text-cyan-300",
      glow: "group-hover:border-cyan-400/30",
      value: "text-cyan-200"
    },
    pink: {
      icon: "border-pink-400/20 bg-pink-500/10 text-pink-300",
      glow: "group-hover:border-pink-400/30",
      value: "text-pink-200"
    }
  };

  const style = styles[color] || styles.violet;

  return (
    <div className={`group rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#17172d] to-[#111120] p-5 shadow-[0_8px_25px_rgba(0,0,0,0.18)] transition-all duration-300 ${style.glow}`}>
      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${style.icon}`}>
          <Icon size={21} />
        </div>
        <Sparkles size={17} className="text-slate-600 transition-colors group-hover:text-violet-300" />
      </div>

      <p className="mt-5 text-sm text-slate-400">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold tracking-tight ${style.value}`}>
        {value}
      </p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, subtitle, count, color }) {
  const styles = {
    violet: "border-violet-400/20 bg-violet-500/10 text-violet-300",
    cyan: "border-cyan-400/20 bg-cyan-500/10 text-cyan-300"
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${styles[color] || styles.violet}`}>
          <Icon size={21} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white md:text-2xl">
            {title}
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {subtitle}
          </p>
        </div>
      </div>

      <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300">
        {count} courses
      </span>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-[24px] border border-dashed border-white/[0.12] bg-gradient-to-br from-[#151528] to-[#10101e] px-6 py-12 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 shadow-[0_0_30px_rgba(139,92,246,0.10)]">
        <Icon size={30} className="text-violet-300" />
      </div>

      <h3 className="mt-5 text-lg font-bold text-slate-200">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default MyCourses;
