
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Sparkles,
  LogOut,
  Users,
  ClipboardCheck,
  Trophy,
  TrendingUp,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ClipboardList,
  BookOpen,
  ShieldCheck,
  ArrowUpRight,
  GraduationCap,
  Activity,
  BarChart3
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [verifiedUser, setVerifiedUser] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState("");
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Checking authentication...");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, assessmentResponse] = await Promise.all([
        API.get("/auth/me"),
        API.get("/assessments/instructor/my")
      ]);

      setVerifiedUser(userResponse.data.user);
      setStatus("Your account is securely authenticated.");

      const assessmentList = assessmentResponse.data.assessments || [];
      setAssessments(assessmentList);

      if (assessmentList.length > 0) {
        setSelectedAssessmentId(currentId => {
          const stillExists = assessmentList.some(
            item => item._id === currentId
          );
          return stillExists ? currentId : assessmentList[0]._id;
        });
      } else {
        setSelectedAssessmentId("");
        setAnalytics(null);
      }
    } catch (err) {
      console.error("Instructor dashboard error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load instructor dashboard."
      );

      if (err.response?.status === 401) {
        setStatus("Authentication verification failed.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!selectedAssessmentId) {
      setAnalytics(null);
      return;
    }

    let cancelled = false;

    const loadAnalytics = async () => {
      try {
        setAnalyticsLoading(true);
        setError("");

        const response = await API.get(
          `/assessment-analytics/${selectedAssessmentId}`
        );

        if (!cancelled) {
          setAnalytics(response.data.analytics);
        }
      } catch (err) {
        console.error("Assessment analytics error:", err);

        if (!cancelled) {
          setAnalytics(null);
          setError(
            err.response?.data?.message ||
            "Unable to load assessment analytics."
          );
        }
      } finally {
        if (!cancelled) {
          setAnalyticsLoading(false);
        }
      }
    };

    loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, [selectedAssessmentId]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const summary = analytics?.summary;
  const assessment = analytics?.assessment;
  const students = analytics?.studentPerformance || [];

  const statCards = [
    {
      title: "Students Attempted",
      value: summary?.totalStudents ?? 0,
      icon: Users,
      color: "text-violet-300",
      bg: "bg-violet-400/10",
      border: "border-violet-400/15",
      glow: "bg-violet-500/10"
    },
    {
      title: "Total Attempts",
      value: summary?.totalAttempts ?? 0,
      icon: ClipboardCheck,
      color: "text-cyan-300",
      bg: "bg-cyan-400/10",
      border: "border-cyan-400/15",
      glow: "bg-cyan-500/10"
    },
    {
      title: "Average Score",
      value: `${summary?.averageScore ?? 0}/${assessment?.totalMarks ?? 0}`,
      icon: TrendingUp,
      color: "text-amber-300",
      bg: "bg-amber-400/10",
      border: "border-amber-400/15",
      glow: "bg-amber-500/10"
    },
    {
      title: "Pass Percentage",
      value: `${summary?.passPercentage ?? 0}%`,
      icon: Trophy,
      color: "text-emerald-300",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/15",
      glow: "bg-emerald-500/10"
    }
  ];

  const cardStyle =
    "rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#19192d] to-[#111322] shadow-[0_12px_35px_rgba(0,0,0,0.18)]";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] text-white">

      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-violet-600/10 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-96 h-96 w-96 rounded-full bg-cyan-500/[0.07] blur-[130px]" />

      {/* Top navigation */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0b0c19]/90 px-5 py-4 shadow-[0_8px_30px_rgba(0,0,0,0.2)] backdrop-blur-2xl md:px-8">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-gradient-to-br from-violet-500/25 to-cyan-500/10 shadow-[0_0_22px_rgba(139,92,246,0.15)]">
            <Sparkles size={21} className="text-violet-300" />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Lumora <span className="text-violet-400">AI</span>
            </h1>
            <p className="text-[10px] font-medium tracking-[0.2em] text-slate-500">
              INSTRUCTOR SPACE
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/instructor/materials")}
            className="flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-2.5 text-xs font-semibold text-emerald-300 transition hover:border-emerald-400/35 hover:bg-emerald-400/15 sm:px-4 sm:text-sm"
          >
            <BookOpen size={16} />
            <span className="hidden sm:inline">Learning Materials</span>
            <span className="sm:hidden">Materials</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/instructor/assessments")}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2.5 text-xs font-semibold text-white shadow-[0_5px_20px_rgba(124,58,237,0.2)] transition hover:from-violet-500 hover:to-indigo-500 sm:px-4 sm:text-sm"
          >
            <ClipboardList size={16} />
            <span className="hidden sm:inline">Assessment Management</span>
            <span className="sm:hidden">Assessments</span>
          </button>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            title="Refresh dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-violet-300"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 items-center gap-2 rounded-xl border border-rose-400/15 bg-rose-400/[0.07] px-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-400/15"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">

        {/* Welcome banner */}
        <section className="relative mb-8 overflow-hidden rounded-3xl border border-violet-400/15 bg-gradient-to-br from-[#281c42] via-[#19182f] to-[#101b2b] p-6 shadow-[0_20px_65px_rgba(0,0,0,0.25)] md:p-9">

          <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full bg-violet-500/15 blur-[100px]" />
          <div className="pointer-events-none absolute bottom-[-130px] right-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

          <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">

            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-xs font-medium tracking-wide text-violet-200">
                <Sparkles size={14} />
                INSTRUCTOR WORKSPACE
              </div>

              <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                Welcome back,
                <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
                  {verifiedUser?.name || user?.name || "Instructor"}!
                </span>
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                Your teaching space is ready. Manage learning materials,
                create assessments and discover how your students are performing.
              </p>
            </div>

            <div className="flex h-28 w-28 shrink-0 items-center justify-center self-center rounded-full border border-violet-300/20 bg-gradient-to-br from-violet-500/20 to-cyan-500/10 shadow-[0_0_55px_rgba(139,92,246,0.18)] md:mr-5 md:h-36 md:w-36">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-[#17152b] md:h-28 md:w-28">
                <GraduationCap size={48} className="text-violet-300" />
              </div>
            </div>

          </div>

          <div className="relative mt-7 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
            <span className="flex items-center gap-2 text-xs text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
              Instructor workspace active
            </span>

            <span className="text-xs text-slate-600">•</span>

            <span className="flex items-center gap-2 text-xs text-slate-400">
              <Activity size={14} className="text-cyan-300" />
              Student performance analytics
            </span>
          </div>
        </section>

        {/* Quick actions */}
        <section className="mb-9 grid gap-5 md:grid-cols-2">

          <ActionCard
            icon={BookOpen}
            title="Learning Materials"
            description="Upload and organize PDFs, videos, links and study notes."
            label="Manage resources"
            accent="emerald"
            onClick={() => navigate("/instructor/materials")}
          />

          <ActionCard
            icon={ClipboardList}
            title="Assessment Management"
            description="Create assessments, manage questions and review submissions."
            label="Manage assessments"
            accent="violet"
            onClick={() => navigate("/instructor/assessments")}
          />

        </section>

        {/* Authentication status */}
        <section className={`${cardStyle} mb-8 p-5 sm:p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-2.5">
                <ShieldCheck size={20} className="text-emerald-300" />
              </div>

              <div>
                <h3 className="font-semibold text-slate-100">
                  Authentication Status
                </h3>
                <p className="mt-1 text-xs text-emerald-300">
                  {status}
                </p>
              </div>
            </div>

            <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-1 text-xs text-emerald-300">
              Secure session
            </span>
          </div>

          {verifiedUser && (
            <div className="mt-5 grid gap-3 border-t border-white/[0.07] pt-5 text-sm sm:grid-cols-3">
              <UserDetail label="Name" value={verifiedUser.name} />
              <UserDetail label="Email" value={verifiedUser.email} />
              <UserDetail label="Role" value={verifiedUser.role} />
            </div>
          )}
        </section>

        {/* Error message */}
        {error && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] p-5 text-sm text-rose-300">
            <AlertCircle size={20} className="shrink-0" />
            <div>
              <p className="font-semibold">Dashboard loading error</p>
              <p className="mt-1 text-rose-200/70">{error}</p>
            </div>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className={`${cardStyle} flex min-h-52 items-center justify-center`}>
            <div className="text-center">
              <Loader2 className="mx-auto animate-spin text-violet-400" size={34} />
              <p className="mt-4 text-sm text-slate-400">
                Loading instructor dashboard...
              </p>
            </div>
          </div>
        ) : assessments.length === 0 ? (
          <div className={`${cardStyle} p-10 text-center`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10">
              <ClipboardCheck className="text-violet-300" size={32} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-100">
              No Assessments Yet
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Create your first assessment to view student performance.
            </p>

            <button
              onClick={() => navigate("/instructor/assessments")}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-indigo-500"
            >
              <ClipboardList size={18} />
              Create Assessment
            </button>
          </div>
        ) : (
          <section>

            {/* Analytics heading */}
            <div className="mb-6">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-violet-300">
                <BarChart3 size={15} />
                PERFORMANCE OVERVIEW
              </div>

              <h3 className="text-2xl font-bold text-white">
                Assessment Analytics
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Real student performance from your assessment records.
              </p>
            </div>

            {/* Assessment selector */}
            <div className={`${cardStyle} mb-7 p-5 sm:p-6`}>
              <label
                htmlFor="assessmentSelect"
                className="mb-3 block text-sm font-semibold text-slate-300"
              >
                Select Assessment
              </label>

              <select
                id="assessmentSelect"
                value={selectedAssessmentId}
                onChange={e => setSelectedAssessmentId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#101222] px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/10"
              >
                {assessments.map(item => (
                  <option key={item._id} value={item._id}>
                    {item.title} ({item.status})
                  </option>
                ))}
              </select>
            </div>

            {analyticsLoading ? (
              <div className={`${cardStyle} flex min-h-52 items-center justify-center`}>
                <div className="text-center">
                  <Loader2 className="mx-auto animate-spin text-violet-400" size={32} />
                  <p className="mt-4 text-sm text-slate-400">
                    Loading assessment analytics...
                  </p>
                </div>
              </div>
            ) : analytics ? (
              <>

                {/* Stat cards */}
                <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {statCards.map(stat => {
                    const Icon = stat.icon;

                    return (
                      <div
                        key={stat.title}
                        className={`group relative overflow-hidden rounded-2xl border ${stat.border} bg-gradient-to-br from-[#19192d] to-[#101322] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(0,0,0,0.25)]`}
                      >
                        <div className={`pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full ${stat.glow} blur-2xl transition group-hover:scale-150`} />

                        <div className="relative flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-slate-400">
                            {stat.title}
                          </p>

                          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}>
                            <Icon className={stat.color} size={23} />
                          </div>
                        </div>

                        <p className="relative mt-5 text-3xl font-bold tracking-tight text-white">
                          {stat.value}
                        </p>

                        <div className="relative mt-3 flex items-center gap-1 text-xs text-slate-500">
                          <ArrowUpRight size={13} className={stat.color} />
                          Assessment insights
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Highest and lowest */}
                <div className="mb-7 grid gap-4 md:grid-cols-2">

                  <div className={`${cardStyle} relative overflow-hidden p-6`}>
                    <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-500/10 blur-2xl" />
                    <div className="relative flex items-center gap-3">
                      <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3">
                        <Trophy size={22} className="text-emerald-300" />
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Highest Score</p>
                        <p className="mt-1 text-3xl font-bold text-emerald-300">
                          {summary?.highestScore ?? 0}/{assessment?.totalMarks ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={`${cardStyle} relative overflow-hidden p-6`}>
                    <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-500/10 blur-2xl" />
                    <div className="relative flex items-center gap-3">
                      <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-3">
                        <TrendingUp size={22} className="text-amber-300" />
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Lowest Score</p>
                        <p className="mt-1 text-3xl font-bold text-amber-300">
                          {summary?.lowestScore ?? 0}/{assessment?.totalMarks ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Current assessment */}
                <div className={`${cardStyle} mb-7 p-6`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.18em] text-violet-300">
                        CURRENT ASSESSMENT
                      </p>
                      <h4 className="mt-2 text-xl font-bold text-white">
                        {assessment?.title}
                      </h4>
                    </div>

                    <div className="rounded-xl border border-violet-400/15 bg-violet-400/10 p-3">
                      <ClipboardList size={23} className="text-violet-300" />
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <InfoPill label="Total Marks" value={assessment?.totalMarks} />
                    <InfoPill label="Passing Marks" value={assessment?.passingMarks} />
                    <InfoPill
                      label="Results Released"
                      value={assessment?.resultsReleased ? "Yes" : "No"}
                    />
                  </div>
                </div>

                {/* Student table */}
                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#19192d] to-[#101322] shadow-[0_15px_45px_rgba(0,0,0,0.2)]">

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] p-5 sm:p-6">
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        Student Performance
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Individual assessment attempt records.
                      </p>
                    </div>

                    <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.07] px-3 py-2 text-xs text-cyan-300">
                      <Users size={14} className="mr-1.5 inline" />
                      {students.length} Records
                    </div>
                  </div>

                  {students.length === 0 ? (
                    <div className="p-10 text-center">
                      <Users size={34} className="mx-auto text-slate-600" />
                      <p className="mt-4 text-sm text-slate-400">
                        No completed student attempts yet.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="bg-[#202039]/80 text-xs uppercase tracking-wider text-slate-400">
                          <tr>
                            <th className="px-6 py-4 font-semibold">Student</th>
                            <th className="px-6 py-4 font-semibold">Attempt</th>
                            <th className="px-6 py-4 font-semibold">Score</th>
                            <th className="px-6 py-4 font-semibold">Percentage</th>
                            <th className="px-6 py-4 font-semibold">Result</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-white/[0.06]">
                          {students.map(student => (
                            <tr
                              key={student.attemptId}
                              className="transition hover:bg-violet-400/[0.04]"
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-cyan-500/10 text-sm font-bold text-violet-300">
                                    {(student.studentName || "S").charAt(0).toUpperCase()}
                                  </div>

                                  <div>
                                    <p className="font-semibold text-slate-200">
                                      {student.studentName}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                      {student.email}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-6 py-4 text-slate-400">
                                #{student.attemptNumber}
                              </td>

                              <td className="px-6 py-4 font-semibold text-slate-200">
                                {student.score}/{student.totalMarks}
                              </td>

                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <span className="min-w-10 text-slate-300">
                                    {student.percentage}%
                                  </span>

                                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                                      style={{
                                        width: `${Math.min(100, Math.max(0, Number(student.percentage) || 0))}%`
                                      }}
                                    />
                                  </div>
                                </div>
                              </td>

                              <td className="px-6 py-4">
                                {student.passed ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[0.08] px-3 py-1.5 text-xs font-semibold text-emerald-300">
                                    <CheckCircle2 size={14} />
                                    Passed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/15 bg-rose-400/[0.08] px-3 py-1.5 text-xs font-semibold text-rose-300">
                                    <XCircle size={14} />
                                    Failed
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                </div>

              </>
            ) : (
              <div className={`${cardStyle} p-8 text-center text-sm text-slate-400`}>
                Analytics are not available right now.
              </div>
            )}

          </section>
        )}

        <footer className="mt-10 flex items-center justify-center gap-2 pb-5 text-xs text-slate-600">
          <Sparkles size={14} className="text-violet-400" />
          Empowering educators. Inspiring learners.
        </footer>

      </main>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, label, accent, onClick }) {
  const styles = {
    emerald: {
      border: "border-emerald-400/15",
      iconBg: "border-emerald-400/20 bg-emerald-400/10",
      icon: "text-emerald-300",
      glow: "bg-emerald-500/10",
      link: "text-emerald-300",
      hover: "group-hover:border-emerald-400/30"
    },
    violet: {
      border: "border-violet-400/15",
      iconBg: "border-violet-400/20 bg-violet-400/10",
      icon: "text-violet-300",
      glow: "bg-violet-500/10",
      link: "text-violet-300",
      hover: "group-hover:border-violet-400/30"
    }
  };

  const style = styles[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border ${style.border} ${style.hover} bg-gradient-to-br from-[#19192d] to-[#101322] p-6 text-left shadow-[0_12px_35px_rgba(0,0,0,0.15)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.25)]`}
    >
      <div className={`pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full ${style.glow} blur-3xl transition group-hover:scale-150`} />

      <div className="relative flex items-start justify-between">
        <div className={`rounded-2xl border p-3 ${style.iconBg}`}>
          <Icon size={27} className={style.icon} />
        </div>

        <ArrowUpRight size={20} className="text-slate-600 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white" />
      </div>

      <div className="relative mt-5">
        <h3 className="text-xl font-bold text-slate-100">{title}</h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
          {description}
        </p>
        <span className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold ${style.link}`}>
          {label}
          <ArrowUpRight size={15} />
        </span>
      </div>
    </button>
  );
}

function UserDetail({ label, value }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-all font-medium capitalize text-slate-200">
        {value || "—"}
      </p>
    </div>
  );
}

function InfoPill({ label, value }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0d1020] p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-slate-200">
        {value ?? "—"}
      </p>
    </div>
  );
}

export default Dashboard;
