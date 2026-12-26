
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
    <section className="mb-10 overflow-hidden rounded-2xl border border-[#e9e3f5] bg-white shadow-[0_8px_28px_rgba(48,35,91,0.06)]">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eeeaf5] p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eee9ff]">
            <ClipboardCheck
              className="text-[#7656d6]"
              size={25}
            />
          </div>

          <div>
            <h3 className="text-xl font-bold text-[#292342]">
              Question Approval
            </h3>

            <p className="mt-1 text-sm text-[#77738c]">
              Review and approve instructor-submitted questions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#f2e5c8] bg-[#fff9eb] px-4 py-2.5 text-sm font-semibold text-[#a36b13]">
          <Clock size={17} />
          {questions.length} Pending
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-6 mt-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="mx-6 mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 p-14 text-[#77738c]">
          <Loader2
            className="animate-spin text-[#7656d6]"
            size={30}
          />
          <p className="text-sm font-medium">
            Loading pending questions...
          </p>
        </div>
      ) : questions.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf8f0]">
            <CheckCircle2
              className="text-[#239765]"
              size={34}
            />
          </div>

          <h4 className="mt-5 text-lg font-bold text-[#292342]">
            No Pending Questions
          </h4>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#77738c]">
            All submitted questions have been reviewed.
            New instructor-submitted questions will appear here.
          </p>

          <button
            type="button"
            onClick={loadPendingQuestions}
            className="mt-5 flex items-center gap-2 rounded-xl border border-[#e5def5] bg-[#f8f6ff] px-4 py-2.5 text-sm font-semibold text-[#7656d6] transition hover:bg-[#eee9ff]"
          >
            <RefreshCw size={16} />
            Refresh Questions
          </button>
        </div>
      ) : (
        /* Pending questions */
        <div className="space-y-5 p-6">
          {questions.map((question, index) => (
            <div
              key={question._id}
              className="rounded-xl border border-[#e9e3f5] bg-[#fcfbff] p-5 transition hover:border-[#d5c9f4]"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-lg bg-[#eee9ff] px-3 py-1.5 text-sm font-bold text-[#7656d6]">
                  Question {index + 1}
                </span>

                <span className="flex items-center gap-1.5 rounded-full border border-[#f2e5c8] bg-[#fff9eb] px-3 py-1.5 text-xs font-semibold text-[#a36b13]">
                  <Clock size={13} />
                  Pending Approval
                </span>
              </div>

              <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#77738c]">
                <span className="flex items-center gap-2">
                  <BookOpen size={15} className="text-[#987ce8]" />
                  {question.courseTitle}
                </span>

                <span>
                  {question.assessmentTitle}
                </span>
              </div>

              <h4 className="text-base font-semibold leading-relaxed text-[#292342]">
                {question.questionText}
              </h4>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(question.options || []).map(
                  (option, optionIndex) => (
                    <div
                      key={optionIndex}
                      className="flex items-start gap-3 rounded-xl border border-[#ebe7f3] bg-white p-3.5 text-sm text-[#514c65]"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f1edff] text-xs font-bold text-[#7656d6]">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>

                      <span className="pt-1">
                        {option.text}
                      </span>
                    </div>
                  )
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#eeeaf5] pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1.5 rounded-lg bg-[#f1edff] px-3 py-2 text-xs font-semibold text-[#7656d6]">
                    <Award size={14} />
                    {question.marks} marks
                  </span>

                  <span className="rounded-lg bg-[#f3f2f7] px-3 py-2 text-xs font-semibold capitalize text-[#77738c]">
                    {question.difficulty}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleApprove(question._id)}
                  disabled={approvingId === question._id}
                  className="flex items-center gap-2 rounded-xl bg-[#7656d6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6040bd] disabled:cursor-not-allowed disabled:opacity-60"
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
