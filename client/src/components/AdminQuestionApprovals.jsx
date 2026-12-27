
import { useCallback, useEffect, useState } from "react";
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
  RefreshCw,
  BookOpen,
  Award
} from "lucide-react";
import API from "../services/api";

function AdminQuestionApprovals() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPendingQuestions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const assessmentResponse = await API.get(
        "/assessments/instructor/my"
      );

      const assessments =
        assessmentResponse.data.assessments || [];

      const questionGroups = await Promise.all(
        assessments.map(async (assessment) => {
          try {
            const response = await API.get(
              `/questions/assessment/${assessment._id}`
            );

            return (response.data.questions || []).map(
              (question) => ({
                ...question,
                assessmentTitle: assessment.title,
                courseTitle:
                  assessment.course?.title || "Course"
              })
            );
          } catch (err) {
            console.error(
              "Unable to load questions:",
              assessment.title,
              err
            );
            return [];
          }
        })
      );

      const allQuestions = questionGroups.flat();

      setQuestions(
        allQuestions.filter(
          (question) =>
            question.approvalStatus === "pending"
        )
      );
    } catch (err) {
      console.error("Question approval loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load pending questions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPendingQuestions();
  }, [loadPendingQuestions]);

  const handleApprove = async (questionId) => {
    try {
      setApprovingId(questionId);
      setError("");
      setSuccess("");

      const response = await API.patch(
        `/questions/${questionId}/approve`
      );

      setQuestions((current) =>
        current.filter(
          (question) => question._id !== questionId
        )
      );

      setSuccess(
        response.data.message ||
        "Question approved successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to approve question."
      );
    } finally {
      setApprovingId("");
    }
  };

  return (
    <section className="relative mb-10 overflow-hidden rounded-2xl border border-violet-400/15 bg-[#111222]/90 shadow-[0_12px_40px_rgba(0,0,0,0.3)] backdrop-blur-xl">

      {/* Ambient glow */}
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-600/10 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-cyan-500/5 blur-[90px]" />

      {/* Header */}
      <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 shadow-[0_0_25px_rgba(139,92,246,0.12)]">
            <ClipboardCheck
              className="text-violet-300"
              size={25}
            />
          </div>

          <div>
            <h3 className="text-xl font-bold tracking-tight text-white">
              Question Approval
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Review and approve instructor-submitted questions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.08] px-4 py-2.5 text-sm font-semibold text-amber-300">
          <Clock size={17} />
          {questions.length} Pending
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="relative mx-6 mt-5 flex items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] p-4 text-sm text-rose-300">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="relative mx-6 mt-5 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] p-4 text-sm text-emerald-300">
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="relative flex flex-col items-center justify-center gap-3 p-14 text-slate-400">
          <Loader2
            className="animate-spin text-violet-400"
            size={30}
          />
          <p className="text-sm font-medium">
            Loading pending questions...
          </p>
        </div>
      ) : questions.length === 0 ? (
        /* Empty state */
        <div className="relative flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 shadow-[0_0_25px_rgba(52,211,153,0.08)]">
            <CheckCircle2
              className="text-emerald-400"
              size={34}
            />
          </div>

          <h4 className="mt-5 text-lg font-bold text-white">
            No Pending Questions
          </h4>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
            All submitted questions have been reviewed.
            New instructor-submitted questions will appear here.
          </p>

          <button
            type="button"
            onClick={loadPendingQuestions}
            className="mt-5 flex items-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-300 transition hover:border-violet-400/40 hover:bg-violet-500/20"
          >
            <RefreshCw size={16} />
            Refresh Questions
          </button>
        </div>
      ) : (
        /* Pending questions */
        <div className="relative space-y-5 p-6">
          {questions.map((question, index) => (
            <div
              key={question._id}
              className="rounded-xl border border-white/[0.07] bg-[#17182b]/80 p-5 transition duration-200 hover:border-violet-400/25 hover:bg-[#1b1c32]"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-lg border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-sm font-bold text-violet-300">
                  Question {index + 1}
                </span>

                <span className="flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/[0.08] px-3 py-1.5 text-xs font-semibold text-amber-300">
                  <Clock size={13} />
                  Pending Approval
                </span>
              </div>

              <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                <span className="flex items-center gap-2">
                  <BookOpen size={15} className="text-violet-400" />
                  {question.courseTitle}
                </span>

                <span className="text-slate-500">
                  {question.assessmentTitle}
                </span>
              </div>

              <h4 className="text-base font-semibold leading-relaxed text-slate-100">
                {question.questionText}
              </h4>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(question.options || []).map(
                  (option, optionIndex) => (
                    <div
                      key={optionIndex}
                      className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#101120] p-3.5 text-sm text-slate-300 transition hover:border-violet-400/20"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-400/20 bg-violet-500/10 text-xs font-bold text-violet-300">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>

                      <span className="pt-1">
                        {option.text}
                      </span>
                    </div>
                  )
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1.5 rounded-lg border border-violet-400/15 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-300">
                    <Award size={14} />
                    {question.marks} marks
                  </span>

                  <span className="rounded-lg border border-white/[0.07] bg-white/[0.04] px-3 py-2 text-xs font-semibold capitalize text-slate-400">
                    {question.difficulty}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleApprove(question._id)}
                  disabled={approvingId === question._id}
                  className="flex items-center gap-2 rounded-xl border border-violet-400/30 bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_5px_20px_rgba(124,58,237,0.2)] transition hover:-translate-y-0.5 hover:from-violet-500 hover:to-purple-500 hover:shadow-[0_8px_25px_rgba(124,58,237,0.3)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {approvingId === question._id ? (
                    <Loader2
                      className="animate-spin"
                      size={17}
                    />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}

                  {approvingId === question._id
                    ? "Approving..."
                    : "Approve Question"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminQuestionApprovals;
