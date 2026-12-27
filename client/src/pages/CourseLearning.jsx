
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BookOpen,
  ChevronRight,
  FileText,
  CheckCircle,
  Circle,
  Loader2,
  GraduationCap,
  Clock,
  Sparkles,
  BookMarked,
  PlayCircle,
  Trophy,
  Zap
} from "lucide-react";
import API from "../services/api";

const CourseLearning = () => {
  const { courseId } = useParams();

  const [topics, setTopics] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [completedMaterials, setCompletedMaterials] = useState([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [completingId, setCompletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const [topicsResponse, progressResponse] = await Promise.all([
          API.get(`/topics/course/${courseId}`),
          API.get(`/progress/course/${courseId}`)
        ]);

        setTopics(topicsResponse.data.topics || []);
        setCompletedMaterials(
          progressResponse.data.completedMaterials || []
        );
        setProgress(progressResponse.data.progress || 0);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load course data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
  }, [courseId]);

  const handleTopicClick = async (topic) => {
    setSelectedTopic(topic);
    setMaterials([]);
    setError("");
    setSuccess("");
    setLessonLoading(true);

    try {
      const response = await API.get(`/materials/topic/${topic._id}`);
      setMaterials(response.data.materials || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load lessons."
      );
    } finally {
      setLessonLoading(false);
    }
  };

  const handleCompleteLesson = async (materialId) => {
    setCompletingId(materialId);
    setError("");
    setSuccess("");

    try {
      const response = await API.post(
        `/progress/complete/${materialId}`
      );

      setCompletedMaterials((previous) =>
        previous.includes(materialId)
          ? previous
          : [...previous, materialId]
      );

      setProgress(response.data.progress);
      setSuccess(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to complete this lesson."
      );
    } finally {
      setCompletingId(null);
    }
  };

  const completedCount = completedMaterials.length;
  const totalTopics = topics.length;
  const progressColor =
    progress === 100 ? "from-emerald-400 to-cyan-400" : "from-violet-500 via-purple-400 to-cyan-400";

  if (loading) {
    return (
      <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-[#080914] text-white">
        <div className="absolute left-1/3 top-1/4 h-72 w-72 rounded-full bg-violet-600/10 blur-[110px]" />
        <div className="relative flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 shadow-[0_0_35px_rgba(139,92,246,0.15)]">
            <Loader2 className="h-8 w-8 animate-spin text-violet-300" />
          </div>
          <p className="text-sm font-medium text-slate-400">
            Preparing your learning space...
          </p>
        </div>
      </div>
    );
  }

  if (error && topics.length === 0) {
    return (
      <div className="relative min-h-screen bg-[#080914] p-6 text-rose-300">
        <div className="mx-auto max-w-4xl rounded-2xl border border-rose-400/20 bg-[#171323] p-6">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen space-y-7 overflow-hidden bg-[#080914] px-4 pb-10 pt-6 text-[#f4f0ff] sm:px-6 lg:px-8">
      {/* Ambient lighting */}
      <div className="pointer-events-none fixed -left-40 top-0 h-[420px] w-[420px] rounded-full bg-violet-600/[0.10] blur-[140px]" />
      <div className="pointer-events-none fixed -right-40 top-72 h-[400px] w-[400px] rounded-full bg-cyan-500/[0.07] blur-[130px]" />
      <div className="pointer-events-none fixed bottom-0 left-1/3 h-72 w-72 rounded-full bg-fuchsia-600/[0.05] blur-[120px]" />

      <div className="relative mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-violet-300">
              <Sparkles size={14} />
              Your Learning Universe
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Course <span className="bg-gradient-to-r from-violet-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent">Learning</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              Explore topics, complete lessons and turn every small step into progress.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#141527]/80 px-4 py-3 shadow-lg shadow-black/10 backdrop-blur-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 text-violet-300">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Learning journey</p>
              <p className="font-semibold text-white">Keep growing</p>
            </div>
          </div>
        </div>

        {/* Progress hero */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#21183d] via-[#15152b] to-[#101b2b] p-6 shadow-[0_18px_55px_rgba(0,0,0,0.28)] sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-violet-500/15 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-cyan-500/[0.09] blur-[80px]" />

          <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-violet-300">
                <Zap size={17} />
                YOUR PROGRESS OVERVIEW
              </div>

              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Every lesson brings you closer.
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Stay consistent, finish your lessons and build knowledge one topic at a time.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                  <p className="text-xs text-slate-500">Topics available</p>
                  <p className="mt-1 text-xl font-bold text-white">{totalTopics}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
                  <p className="text-xs text-slate-500">Lessons completed</p>
                  <p className="mt-1 text-xl font-bold text-emerald-300">{completedCount}</p>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-5 self-center md:self-auto">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full bg-[conic-gradient(from_220deg,#8b5cf6_0%,#c084fc_45%,#38bdf8_70%,#29223e_70%)] p-[3px] shadow-[0_0_35px_rgba(139,92,246,0.22)]">
                <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#15152b]">
                  <span className="text-4xl font-bold tabular-nums text-white">{progress}%</span>
                  <span className="mt-1 text-xs font-medium text-slate-400">Completed</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mt-7">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-400">Overall course progress</span>
              <span className="font-bold text-violet-300">{progress}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-black/35">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${progressColor} shadow-[0_0_18px_rgba(167,139,250,0.35)] transition-all duration-700`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-500/[0.08] p-4 text-sm text-rose-300">
            <span className="mt-0.5">!</span>
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.08] p-4 text-sm text-emerald-300">
            <CheckCircle size={18} />
            {success}
          </div>
        )}

        {/* Main learning layout */}
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Topics sidebar */}
          <section className="relative overflow-hidden rounded-2xl border border-violet-300/10 bg-[#111222]/90 p-5 shadow-[0_12px_35px_rgba(0,0,0,0.22)] backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
                  Learning path
                </p>
                <h2 className="mt-1 flex items-center gap-2 text-lg font-bold text-white">
                  <BookOpen className="text-violet-400" size={20} />
                  Course Topics
                </h2>
              </div>

              <span className="rounded-lg border border-violet-300/15 bg-violet-400/10 px-2.5 py-1 text-xs font-semibold text-violet-300">
                {topics.length} Topics
              </span>
            </div>

            {topics.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-9 text-center">
                <BookMarked className="mx-auto mb-3 text-slate-600" size={30} />
                <p className="text-sm text-slate-400">No topics available.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {topics.map((topic, index) => {
                  const isSelected = selectedTopic?._id === topic._id;

                  return (
                    <button
                      key={topic._id}
                      onClick={() => handleTopicClick(topic)}
                      className={`group flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-violet-400/40 bg-gradient-to-r from-violet-500/15 to-cyan-500/[0.05] shadow-[0_0_22px_rgba(139,92,246,0.09)]"
                          : "border-white/[0.06] bg-[#18192b] hover:border-violet-400/25 hover:bg-[#1d1e33]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition ${
                            isSelected
                              ? "bg-violet-500/20 text-violet-200"
                              : "border border-white/[0.06] bg-white/[0.04] text-slate-400 group-hover:text-violet-300"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-100">
                            {topic.title}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Clock size={12} />
                            {topic.estimatedDuration} minutes
                          </p>
                        </div>
                      </div>

                      <ChevronRight
                        size={18}
                        className={`shrink-0 transition ${
                          isSelected
                            ? "translate-x-0.5 text-violet-300"
                            : "text-slate-600 group-hover:translate-x-0.5 group-hover:text-violet-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Lessons panel */}
          <section className="relative min-h-[480px] overflow-hidden rounded-2xl border border-violet-300/10 bg-[#111222]/90 p-5 shadow-[0_12px_35px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:p-6 lg:col-span-2">
            {!selectedTopic ? (
              <div className="flex min-h-[430px] flex-col items-center justify-center text-center">
                <div className="relative mb-6">
                  <div className="absolute inset-0 rounded-3xl bg-violet-500/20 blur-2xl" />
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-violet-300/20 bg-gradient-to-br from-violet-500/20 to-cyan-500/[0.06] shadow-[0_0_35px_rgba(139,92,246,0.12)]">
                    <BookOpen className="h-11 w-11 text-violet-300" />
                  </div>
                </div>

                <span className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
                  Your next chapter
                </span>
                <h2 className="text-2xl font-bold text-white">
                  Ready to Learn?
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
                  Select a topic from the learning path to explore its lessons and start learning.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.07] pb-5">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                      <BookMarked size={14} />
                      Selected Topic
                    </div>

                    <h2 className="text-2xl font-bold text-white">
                      {selectedTopic.title}
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                      {selectedTopic.description}
                    </p>
                  </div>

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
                    <PlayCircle size={25} />
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  {lessonLoading ? (
                    <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-slate-400">
                      <Loader2 className="animate-spin text-violet-400" size={21} />
                      Loading lessons...
                    </div>
                  ) : (
                    materials.map((material, index) => {
                      const isCompleted = completedMaterials.includes(material._id);

                      return (
                        <article
                          key={material._id}
                          className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#191a2d] to-[#121323] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/25 hover:shadow-[0_12px_30px_rgba(0,0,0,0.22)]"
                        >
                          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/[0.05] blur-3xl transition group-hover:bg-violet-500/10" />

                          <div className="relative flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-3">
                              <div className="rounded-xl border border-violet-300/15 bg-violet-400/10 p-3 text-violet-300">
                                <FileText size={21} />
                              </div>

                              <div className="min-w-0">
                                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  Lesson {index + 1}
                                </p>
                                <h3 className="text-lg font-bold text-white">
                                  {material.title}
                                </h3>
                              </div>
                            </div>

                            {isCompleted && (
                              <span className="flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                                <CheckCircle size={13} />
                                Done
                              </span>
                            )}
                          </div>

                          <p className="relative mt-4 text-sm leading-6 text-slate-400">
                            {material.description}
                          </p>

                          {material.type === "text" && (
                            <pre className="relative mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-white/[0.06] bg-[#0b0c19] p-4 font-sans text-sm leading-7 text-slate-300">
                              {material.content}
                            </pre>
                          )}

                          {material.type !== "text" && material.resourceUrl && (
                            <a
                              href={material.resourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative mt-4 inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] px-4 py-2.5 text-sm font-semibold text-cyan-300 transition hover:border-cyan-300/40 hover:bg-cyan-400/15"
                            >
                              <FileText size={16} />
                              Open Learning Resource
                              <ChevronRight size={15} />
                            </a>
                          )}

                          <button
                            onClick={() => handleCompleteLesson(material._id)}
                            disabled={isCompleted || completingId === material._id}
                            className={`relative mt-5 flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-all duration-200 ${
                              isCompleted
                                ? "cursor-not-allowed border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                                : "border-violet-400/25 bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-[0_5px_20px_rgba(139,92,246,0.15)] hover:-translate-y-0.5 hover:from-violet-500 hover:to-purple-500 hover:shadow-[0_8px_25px_rgba(139,92,246,0.25)] disabled:opacity-60"
                            }`}
                          >
                            {completingId === material._id ? (
                              <>
                                <Loader2 size={18} className="animate-spin" />
                                Saving...
                              </>
                            ) : isCompleted ? (
                              <>
                                <CheckCircle size={18} />
                                Lesson Completed
                              </>
                            ) : (
                              <>
                                <Circle size={18} />
                                Mark as Completed
                              </>
                            )}
                          </button>
                        </article>
                      );
                    })
                  )}

                  {!lessonLoading && materials.length === 0 && (
                    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-12 text-center">
                      <BookOpen className="mx-auto mb-3 text-slate-600" size={32} />
                      <p className="font-medium text-slate-300">
                        No Learning Materials Yet
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        Lessons for this topic will appear here once they are added.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Completion footer */}
        {progress === 100 && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-emerald-400/20 bg-gradient-to-r from-emerald-500/[0.08] to-cyan-500/[0.06] p-6 text-center sm:flex-row sm:text-left">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
              <Trophy size={25} />
            </div>
            <div>
              <h3 className="font-bold text-emerald-200">Course Progress Complete!</h3>
              <p className="mt-1 text-sm text-slate-400">
                Amazing work. You have completed all the learning materials in this course.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseLearning;
