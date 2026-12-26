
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
  BookOpen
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
        setSelectedAssessmentId((currentId) => {
          const stillExists = assessmentList.some(
            (item) => item._id === currentId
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
      color: "text-[#7656d6]",
      bg: "bg-[#eee9ff]"
    },
    {
      title: "Total Attempts",
      value: summary?.totalAttempts ?? 0,
      icon: ClipboardCheck,
      color: "text-[#4779c9]",
      bg: "bg-[#eaf1ff]"
    },
    {
      title: "Average Score",
      value: `${summary?.averageScore ?? 0}/${assessment?.totalMarks ?? 0}`,
      icon: TrendingUp,
      color: "text-[#b7791f]",
      bg: "bg-[#fff5df]"
    },
    {
      title: "Pass Percentage",
      value: `${summary?.passPercentage ?? 0}%`,
      icon: Trophy,
      color: "text-[#16845b]",
      bg: "bg-[#e7f7ef]"
    }
  ];

  const cardStyle =
    "rounded-2xl border border-[#e9e3f5] bg-white p-6 shadow-[0_5px_20px_rgba(48,35,91,0.05)]";

  return (
    <div className="min-h-screen bg-[#f7f6fc] text-[#292342]">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[#e9e3f5] bg-white/95 px-6 py-5 shadow-sm backdrop-blur md:px-8">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Sparkles className="text-[#7656d6]" />
          Lumora <span className="text-[#7656d6]">AI</span>
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/instructor/materials")}
            className="flex items-center gap-2 rounded-xl bg-[#e9f7ef] px-4 py-2.5 text-sm font-semibold text-[#16845b] hover:bg-[#d9f1e4]"
          >
            <BookOpen size={17} />
            Learning Materials
          </button>

          <button
            type="button"
            onClick={() => navigate("/instructor/assessments")}
            className="flex items-center gap-2 rounded-xl bg-[#7656d6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6040bd]"
          >
            <ClipboardList size={17} />
            Assessment Management
          </button>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#e9e3f5] bg-white px-4 py-2.5 text-sm font-medium text-[#77738c] hover:bg-[#f5f2fc]"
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
            className="flex items-center gap-2 rounded-xl bg-[#fff0f2] px-4 py-2.5 text-sm font-semibold text-[#d94b62] hover:bg-[#ffe2e7]"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <div className="mb-8 rounded-3xl border border-[#e7defb] bg-gradient-to-r from-[#eee9ff] via-[#f7f3ff] to-[#fdfaff] p-7 md:p-9">
          <p className="text-sm font-bold tracking-widest text-[#7656d6]">
            INSTRUCTOR WORKSPACE
          </p>

          <h2 className="mt-3 text-3xl font-bold text-[#292342] md:text-4xl">
            Welcome, {verifiedUser?.name || user?.name || "Instructor"}!
          </h2>

          <p className="mt-3 text-[#77738c]">
            Manage learning materials, assessments and student performance.
          </p>
        </div>

        <section className="mb-8 grid gap-5 md:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate("/instructor/materials")}
            className="group rounded-2xl border border-[#dcefe4] bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e7f7ef]">
              <BookOpen className="text-[#16845b]" size={27} />
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#292342]">
              Learning Materials
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#77738c]">
              Upload and organize PDFs, videos, links and study notes.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/instructor/assessments")}
            className="group rounded-2xl border border-[#e7defb] bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eee9ff]">
              <ClipboardList className="text-[#7656d6]" size={27} />
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#292342]">
              Assessment Management
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#77738c]">
              Create assessments and manage your questions.
            </p>
          </button>
        </section>

        <section className={cardStyle + " mb-8"}>
          <h3 className="font-bold text-[#292342]">Authentication Status</h3>
          <p className="mt-2 text-sm font-medium text-[#7656d6]">{status}</p>

          {verifiedUser && (
            <div className="mt-4 grid gap-3 text-sm text-[#77738c] sm:grid-cols-3">
              <p>Name: {verifiedUser.name}</p>
              <p>Email: {verifiedUser.email}</p>
              <p>Role: {verifiedUser.role}</p>
            </div>
          )}
        </section>

        {error && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-[#f4cbd2] bg-[#fff0f2] p-5 text-sm text-[#c43e56]">
            <AlertCircle size={20} className="shrink-0" />
            <div>
              <p className="font-semibold">Dashboard loading error</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className={cardStyle + " flex min-h-48 items-center justify-center"}>
            <Loader2 className="animate-spin text-[#7656d6]" size={30} />
            <span className="ml-3 text-[#77738c]">
              Loading instructor dashboard...
            </span>
          </div>
        ) : assessments.length === 0 ? (
          <div className={cardStyle + " p-10 text-center"}>
            <ClipboardCheck className="mx-auto text-[#7656d6]" size={40} />
            <h3 className="mt-4 text-xl font-bold text-[#292342]">
              No Assessments Yet
            </h3>
            <p className="mt-2 text-[#77738c]">
              Create your first assessment to view student performance.
            </p>

            <button
              onClick={() => navigate("/instructor/assessments")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7656d6] px-5 py-3 font-semibold text-white hover:bg-[#6040bd]"
            >
              <ClipboardList size={18} />
              Create Assessment
            </button>
          </div>
        ) : (
          <section>
            <div className="mb-6">
              <p className="text-sm font-bold tracking-widest text-[#7656d6]">
                PERFORMANCE OVERVIEW
              </p>
              <h3 className="mt-2 text-2xl font-bold text-[#292342]">
                Assessment Analytics
              </h3>
              <p className="mt-1 text-sm text-[#77738c]">
                Real student performance from your assessment records.
              </p>
            </div>

            <div className={cardStyle + " mb-8"}>
              <label
                htmlFor="assessmentSelect"
                className="mb-3 block text-sm font-semibold text-[#55506d]"
              >
                Select Assessment
              </label>

              <select
                id="assessmentSelect"
                value={selectedAssessmentId}
                onChange={(e) => setSelectedAssessmentId(e.target.value)}
                className="w-full rounded-xl border border-[#e3dcef] bg-[#fcfbff] px-4 py-3 text-[#292342] outline-none focus:border-[#7656d6] focus:ring-2 focus:ring-[#7656d6]/15"
              >
                {assessments.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title} ({item.status})
                  </option>
                ))}
              </select>
            </div>

            {analyticsLoading ? (
              <div className={cardStyle + " flex min-h-48 items-center justify-center"}>
                <Loader2 className="animate-spin text-[#7656d6]" size={30} />
                <span className="ml-3 text-[#77738c]">
                  Loading assessment analytics...
                </span>
              </div>
            ) : analytics ? (
              <>
                <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {statCards.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div key={stat.title} className={cardStyle}>
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-[#77738c]">
                            {stat.title}
                          </p>
                          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                            <Icon className={stat.color} size={24} />
                          </div>
                        </div>
                        <p className="mt-5 text-3xl font-bold text-[#292342]">
                          {stat.value}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mb-8 grid gap-5 md:grid-cols-2">
                  <div className={cardStyle}>
                    <h4 className="font-semibold text-[#77738c]">
                      Highest Score
                    </h4>
                    <p className="mt-3 text-3xl font-bold text-[#16845b]">
                      {summary?.highestScore ?? 0}/{assessment?.totalMarks ?? 0}
                    </p>
                  </div>

                  <div className={cardStyle}>
                    <h4 className="font-semibold text-[#77738c]">
                      Lowest Score
                    </h4>
                    <p className="mt-3 text-3xl font-bold text-[#b7791f]">
                      {summary?.lowestScore ?? 0}/{assessment?.totalMarks ?? 0}
                    </p>
                  </div>
                </div>

                <div className={cardStyle + " mb-8"}>
                  <p className="text-sm font-bold tracking-widest text-[#7656d6]">
                    CURRENT ASSESSMENT
                  </p>
                  <h4 className="mt-2 text-xl font-bold text-[#292342]">
                    {assessment?.title}
                  </h4>
                  <div className="mt-4 flex flex-wrap gap-5 text-sm text-[#77738c]">
                    <span>Total Marks: {assessment?.totalMarks}</span>
                    <span>Passing Marks: {assessment?.passingMarks}</span>
                    <span>
                      Results Released: {assessment?.resultsReleased ? "Yes" : "No"}
                    </span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#e9e3f5] bg-white shadow-[0_5px_20px_rgba(48,35,91,0.05)]">
                  <div className="border-b border-[#eeeaf5] p-6">
                    <h3 className="text-xl font-bold text-[#292342]">
                      Student Performance
                    </h3>
                    <p className="mt-1 text-sm text-[#77738c]">
                      Individual assessment attempt records.
                    </p>
                  </div>

                  {students.length === 0 ? (
                    <p className="p-8 text-center text-sm text-[#77738c]">
                      No completed student attempts yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="bg-[#f4f1fb] text-[#625b7d]">
                          <tr>
                            <th className="px-6 py-4">Student</th>
                            <th className="px-6 py-4">Attempt</th>
                            <th className="px-6 py-4">Score</th>
                            <th className="px-6 py-4">Percentage</th>
                            <th className="px-6 py-4">Result</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-[#eeeaf5]">
                          {students.map((student) => (
                            <tr
                              key={student.attemptId}
                              className="transition hover:bg-[#faf8ff]"
                            >
                              <td className="px-6 py-4">
                                <p className="font-semibold text-[#292342]">
                                  {student.studentName}
                                </p>
                                <p className="mt-1 text-xs text-[#89849b]">
                                  {student.email}
                                </p>
                              </td>
                              <td className="px-6 py-4 text-[#77738c]">
                                #{student.attemptNumber}
                              </td>
                              <td className="px-6 py-4 font-semibold text-[#292342]">
                                {student.score}/{student.totalMarks}
                              </td>
                              <td className="px-6 py-4 text-[#77738c]">
                                {student.percentage}%
                              </td>
                              <td className="px-6 py-4">
                                {student.passed ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e7f7ef] px-3 py-1 text-xs font-semibold text-[#16845b]">
                                    <CheckCircle2 size={15} />
                                    Passed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0f2] px-3 py-1 text-xs font-semibold text-[#d94b62]">
                                    <XCircle size={15} />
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
              <div className={cardStyle + " p-8 text-center text-[#77738c]"}>
                Analytics are not available right now.
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
