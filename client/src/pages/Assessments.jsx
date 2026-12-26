
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ClipboardCheck,
  Clock,
  Trophy,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  Send,
  ShieldAlert
} from "lucide-react";

import API from "../services/api";

const getOptionText = (option) => {
  if (typeof option === "string") return option;
  if (option && typeof option === "object") return option.text || "";
  return "";
};

const isCompletedStatus = (status) =>
  status === "submitted" || status === "expired";

function Assessments() {
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [assessments, setAssessments] = useState([]);
  const [history, setHistory] = useState([]);

  const [activeAssessment, setActiveAssessment] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const [violationCount, setViolationCount] = useState(0);
  const [warningMessage, setWarningMessage] = useState("");

  const timerRef = useRef(null);
  const saveQueueRef = useRef(Promise.resolve());

  const violationCountRef = useRef(0);
  const lastViolationAtRef = useRef(0);
  const submitAssessmentRef = useRef(null);
  const submitLockRef = useRef(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [enrollmentResponse, historyResponse] = await Promise.all([
        API.get("/enrollments/my"),
        API.get("/assessment-results/my-history")
      ]);

      const enrollments = enrollmentResponse.data.enrollments || [];
      const attempts = historyResponse.data.attempts || [];

      setHistory(attempts);

      const courseIds = [
        ...new Set(
          enrollments
            .filter((item) => item.course?._id)
            .map((item) => item.course._id)
        )
      ];

      const assessmentResponses = await Promise.all(
        courseIds.map((courseId) =>
          API.get(`/assessments/course/${courseId}`)
        )
      );

      const allAssessments = assessmentResponses.flatMap(
        (response) => response.data.assessments || []
      );

      setAssessments(allAssessments);
    } catch (err) {
      console.error("Assessment loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load assessments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const exitFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Unable to exit fullscreen:", err);
    }
  };

  const completedAttempts = history.filter((item) =>
    isCompletedStatus(item.status)
  );

  const pendingAttempts = history.filter(
    (item) =>
      item.status === "in-progress" ||
      item.status === "finalizing"
  );

  const startAssessment = async (assessment) => {
    if (starting) return;

    try {
      let fullscreenPromise = null;

      if (
        !document.fullscreenElement &&
        document.documentElement.requestFullscreen
      ) {
        fullscreenPromise = document.documentElement
          .requestFullscreen()
          .catch((err) => {
            console.warn("Fullscreen request was not accepted:", err);
            return null;
          });
      }

      setStarting(true);
      setError("");
      setResult(null);
      setWarningMessage("");
      setViolationCount(0);

      violationCountRef.current = 0;
      lastViolationAtRef.current = 0;

      const response = await API.post(
        `/attempts/${assessment._id}/start`
      );

      const data = response.data;

      if (fullscreenPromise) {
        await fullscreenPromise;
      }

      if (data.result) {
        await exitFullscreen();
        setResult(data.result);
        setActiveAssessment(assessment);
        await loadData();
        return;
      }

      if (!data.attempt || !Array.isArray(data.questions)) {
        throw new Error("Invalid assessment response from server.");
      }

      setActiveAssessment(assessment);
      setAttempt(data.attempt);
      setQuestions(data.questions);
      setRemainingSeconds(
        Math.max(0, Number(data.remainingSeconds) || 0)
      );

      const existingAnswers = {};

      (data.attempt.answers || []).forEach((answer) => {
        const questionId =
          typeof answer.question === "object"
            ? answer.question?._id
            : answer.question;

        if (questionId) {
          existingAnswers[questionId] = answer.selectedOption;
        }
      });

      setAnswers(existingAnswers);
      saveQueueRef.current = Promise.resolve();
      submitLockRef.current = false;
    } catch (err) {
      console.error("Start assessment error:", err);
      await exitFullscreen();

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to start assessment."
      );
    } finally {
      setStarting(false);
    }
  };

  const saveAnswer = async (questionId, selectedOption) => {
    if (
      !attempt ||
      submitting ||
      submitLockRef.current ||
      remainingSeconds <= 0
    ) {
      return;
    }

    setAnswers((previous) => ({
      ...previous,
      [questionId]: selectedOption
    }));

    setSaving(true);
    setError("");

    const saveOperation = saveQueueRef.current.then(() =>
      API.patch(`/attempts/${attempt._id}/answer`, {
        questionId,
        selectedOption
      })
    );

    saveQueueRef.current = saveOperation.catch(() => {});

    try {
      await saveOperation;
    } catch (err) {
      console.error("Save answer error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to save your answer. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const submitAssessment = async (automatic = false) => {
    if (
      !attempt ||
      submitting ||
      submitLockRef.current
    ) {
      return;
    }

    if (
      !automatic &&
      !window.confirm("Are you sure you want to submit this assessment?")
    ) {
      return;
    }

    submitLockRef.current = true;

    try {
      setSubmitting(true);
      setError("");

      await saveQueueRef.current;

      const response = await API.post(
        `/attempts/${attempt._id}/submit`
      );

      await exitFullscreen();

      setResult(response.data.result);
      setAttempt(null);
      setQuestions([]);
      setAnswers({});
      setWarningMessage("");

      await loadData();
    } catch (err) {
      console.error("Submit assessment error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to submit assessment. Please try again."
      );

      submitLockRef.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  submitAssessmentRef.current = submitAssessment;

  useEffect(() => {
    if (!attempt || result || submitting) return;

    const registerViolation = (reason) => {
      const now = Date.now();

      if (now - lastViolationAtRef.current < 1500) return;

      lastViolationAtRef.current = now;

      const nextCount = violationCountRef.current + 1;

      violationCountRef.current = nextCount;
      setViolationCount(nextCount);

      if (nextCount >= 3) {
        setWarningMessage(
          "Third violation detected. Your assessment is being submitted automatically."
        );

        submitAssessmentRef.current?.(true);
        return;
      }

      setWarningMessage(
        `${reason}. Warning ${nextCount} of 3. Please stay on the assessment screen.`
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        registerViolation(
          "You switched tabs or left the assessment window"
        );
      }
    };

    const handleWindowBlur = () => {
      registerViolation("Assessment window lost focus");
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        registerViolation("You exited fullscreen mode");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [attempt?._id, result, submitting]);

  useEffect(() => {
    if (!attempt || result || submitting) return;

    if (remainingSeconds <= 0) {
      submitAssessmentRef.current?.(true);
      return;
    }

    timerRef.current = setTimeout(() => {
      setRemainingSeconds((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [attempt, remainingSeconds, result, submitting]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  };

  const getAttemptForAssessment = (assessmentId) =>
    history.find(
      (item) =>
        item.assessmentId === assessmentId &&
        item.status === "in-progress"
    );

  const getCompletedCount = (assessmentId) =>
    history.filter(
      (item) =>
        item.assessmentId === assessmentId &&
        isCompletedStatus(item.status)
    ).length;

  const isAvailable = (assessment) => {
    const now = Date.now();

    if (
      assessment.availableFrom &&
      now < new Date(assessment.availableFrom).getTime()
    ) {
      return false;
    }

    if (
      assessment.availableUntil &&
      now > new Date(assessment.availableUntil).getTime()
    ) {
      return false;
    }

    return true;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <Loader2 className="animate-spin text-violet-400" size={32} />
        <span className="ml-3 text-slate-300">
          Loading assessments...
        </span>
      </div>
    );
  }

  if (activeAssessment && attempt && questions.length > 0) {
    const answeredCount = Object.values(answers).filter(
      (value) => value !== null && value !== undefined
    ).length;

    return (
      <div className="min-h-screen bg-slate-950 p-5 text-white md:p-10">
        <div className="mx-auto max-w-4xl">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-violet-400">
                LUMORA ASSESSMENT
              </p>

              <h1 className="mt-2 text-2xl font-bold md:text-3xl">
                {activeAssessment.title}
              </h1>
            </div>

            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 font-bold ${
                remainingSeconds <= 60
                  ? "border-red-500/30 bg-red-500/10 text-red-400"
                  : "border-violet-500/30 bg-violet-500/10 text-violet-300"
              }`}
            >
              <Clock size={20} />
              {formatTime(remainingSeconds)}
            </div>
          </header>

          <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert
                className="mt-0.5 shrink-0 text-amber-400"
                size={21}
              />

              <div className="flex-1">
                <p className="font-semibold text-amber-300">
                  Assessment Security
                </p>

                <p className="mt-1 text-sm text-slate-300">
                  Do not switch tabs or exit fullscreen. Your assessment will
                  be automatically submitted after 3 violations.
                </p>

                <div className="mt-3 flex items-center gap-2">
                  {[1, 2, 3].map((number) => (
                    <div
                      key={number}
                      className={`h-2 flex-1 rounded-full ${
                        violationCount >= number
                          ? "bg-red-500"
                          : "bg-slate-700"
                      }`}
                    />
                  ))}

                  <span className="text-xs font-semibold text-amber-300">
                    {violationCount}/3
                  </span>
                </div>
              </div>
            </div>
          </div>

          {warningMessage && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle className="shrink-0" size={20} />
              <p>{warningMessage}</p>
            </div>
          )}

          <div className="mb-6 rounded-xl border border-white/10 bg-slate-900 p-4">
            <div className="flex justify-between text-sm text-slate-400">
              <span>Progress</span>
              <span>
                {answeredCount}/{questions.length} answered
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-violet-500 transition-all"
                style={{
                  width: `${(answeredCount / questions.length) * 100}%`
                }}
              />
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {questions.map((question, index) => (
            <section
              key={question._id}
              className="mb-5 rounded-2xl border border-white/10 bg-slate-900 p-5 md:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-violet-400">
                  Question {index + 1}
                </span>

                <span className="text-xs text-slate-500">
                  {question.marks} marks
                </span>
              </div>

              <h2 className="mt-4 text-lg font-semibold leading-7">
                {question.questionText}
              </h2>

              <div className="mt-5 grid gap-3">
                {(question.options || []).map((option, optionIndex) => {
                  const selected =
                    answers[question._id] === optionIndex;

                  return (
                    <button
                      key={option?._id || optionIndex}
                      type="button"
                      disabled={
                        saving ||
                        submitting ||
                        remainingSeconds <= 0
                      }
                      onClick={() =>
                        saveAnswer(question._id, optionIndex)
                      }
                      className={`rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-violet-500 bg-violet-500/15 text-white"
                          : "border-white/10 bg-slate-950 text-slate-300 hover:border-violet-400/50"
                      }`}
                    >
                      <span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-xs">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>

                      {getOptionText(option)}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/95 p-4 shadow-xl backdrop-blur">
            <span className="text-xs text-slate-400">
              {saving
                ? "Saving answer..."
                : "Answers are saved to your account."}
            </span>

            <button
              type="button"
              onClick={() => submitAssessment(false)}
              disabled={submitting || saving}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold hover:bg-violet-500 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Send size={18} />
              )}

              {submitting ? "Submitting..." : "Submit Assessment"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-5 text-white">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-8 text-center">
          {result.passed ? (
            <CheckCircle2 className="mx-auto text-emerald-400" size={60} />
          ) : (
            <XCircle className="mx-auto text-red-400" size={60} />
          )}

          <h1 className="mt-5 text-3xl font-bold">
            {result.passed ? "Congratulations!" : "Keep Practicing!"}
          </h1>

          <p className="mt-2 text-slate-400">
            {result.passed
              ? "You passed the assessment."
              : "You can improve with more practice."}
          </p>

          <div className="my-8 rounded-2xl bg-slate-950 p-6">
            <p className="text-sm text-slate-400">Your Score</p>

            <p className="mt-2 text-4xl font-bold text-violet-400">
              {result.score}/{result.totalMarks}
            </p>

            <p className="mt-2 text-slate-400">
              {result.percentage}%
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setResult(null);
              setActiveAssessment(null);
              setViolationCount(0);
              setWarningMessage("");
              submitLockRef.current = false;
              loadData();
            }}
            className="w-full rounded-xl bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500"
          >
            Back to Assessments
          </button>
        </div>
      </div>
    );
  }

  const availableCount = assessments.filter(
    (assessment) =>
      isAvailable(assessment) &&
      !getAttemptForAssessment(assessment._id) &&
      getCompletedCount(assessment._id) < assessment.maxAttempts
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <header className="mb-10">
        <p className="text-sm text-violet-400">
          TEST YOUR KNOWLEDGE
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Assessments
        </h1>

        <p className="mt-2 text-slate-400">
          Challenge yourself and track your learning performance.
        </p>
      </header>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={20} />
          {error}

          <button
            type="button"
            onClick={loadData}
            className="ml-auto underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <ClipboardCheck className="text-violet-400" size={24} />
          <h3 className="mt-4 text-2xl font-bold">{availableCount}</h3>
          <p className="mt-1 text-sm text-slate-400">Available Tests</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <Clock className="text-amber-400" size={24} />
          <h3 className="mt-4 text-2xl font-bold">
            {pendingAttempts.length}
          </h3>
          <p className="mt-1 text-sm text-slate-400">Pending Attempts</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
          <Trophy className="text-emerald-400" size={24} />
          <h3 className="mt-4 text-2xl font-bold">
            {completedAttempts.length}
          </h3>
          <p className="mt-1 text-sm text-slate-400">Completed Tests</p>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5">
          <h2 className="text-xl font-bold">Your Assessments</h2>
          <p className="mt-1 text-sm text-slate-400">
            Assessments published in your enrolled courses.
          </p>
        </div>

        {assessments.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-slate-900/50 p-8 text-center">
            <ClipboardCheck size={42} className="text-violet-400" />

            <h3 className="mt-5 text-xl font-semibold">
              No assessments available yet
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
              Your instructor's published assessments will appear here
              once available in your enrolled courses.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-violet-400">
              <Sparkles size={15} />
              Every assessment helps you grow
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {assessments.map((assessment) => {
              const active = getAttemptForAssessment(assessment._id);
              const completed = getCompletedCount(assessment._id);
              const remaining = assessment.maxAttempts - completed;
              const available = isAvailable(assessment);

              const disabled =
                !active && (!available || remaining <= 0);

              return (
                <article
                  key={assessment._id}
                  className="rounded-2xl border border-white/10 bg-slate-900 p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="rounded-lg bg-violet-500/10 px-3 py-1 text-xs text-violet-400">
                        Published
                      </span>

                      <h3 className="mt-4 text-xl font-bold">
                        {assessment.title}
                      </h3>
                    </div>

                    <ClipboardCheck
                      className="shrink-0 text-violet-400"
                      size={26}
                    />
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {assessment.description ||
                      "Complete this assessment to evaluate your knowledge."}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock size={15} />
                      {assessment.durationMinutes} minutes
                    </span>

                    <span className="flex items-center gap-1">
                      <Trophy size={15} />
                      {assessment.totalMarks} marks
                    </span>

                    <span>
                      {active
                        ? "Attempt in progress"
                        : `${Math.max(remaining, 0)} attempts remaining`}
                    </span>
                  </div>

                  {!available && !active && (
                    <p className="mt-4 text-xs text-amber-400">
                      This assessment is currently outside its availability period.
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={starting || disabled}
                    onClick={() => startAssessment(assessment)}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {starting ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : active ? (
                      <RotateCcw size={18} />
                    ) : (
                      <Play size={18} />
                    )}

                    {active ? "Resume Assessment" : "Start Assessment"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-5 text-xl font-bold">Assessment History</h2>

        {history.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-slate-900 p-6 text-sm text-slate-400">
            You haven't attempted any assessments yet.
          </p>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div
                key={item.attemptId}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-slate-900 p-5"
              >
                <div>
                  <h3 className="font-semibold">
                    {item.assessmentTitle}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Attempt {item.attemptNumber}
                  </p>
                </div>

                <div className="text-right">
                  {item.status === "in-progress" ? (
                    <span className="text-sm text-amber-400">
                      In Progress
                    </span>
                  ) : item.status === "finalizing" ? (
                    <span className="text-sm text-amber-400">
                      Submission processing
                    </span>
                  ) : isCompletedStatus(item.status) ? (
                    <>
                      <p className="font-semibold">
                        {item.score}/{item.totalMarks}
                      </p>

                      <p
                        className={`mt-1 text-xs ${
                          item.passed
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {item.passed ? "Passed" : "Failed"} · {item.percentage}%
                      </p>
                    </>
                  ) : (
                    <span className="text-sm text-slate-400">
                      Status unavailable
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={loadData}
          className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300"
        >
          <RotateCcw size={15} />
          Refresh assessments
        </button>
      </div>
    </div>
  );
}

export default Assessments;
