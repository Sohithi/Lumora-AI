
import { useEffect, useState } from "react";
import {
  Dna,
  Brain,
  Target,
  TrendingUp,
  Clock,
  Sparkles,
  Activity,
  Trophy,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
  ChartNoAxesCombined
} from "lucide-react";
import api from "../services/api";

function LearningDNA() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLearningDNA = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/progress/dashboard");
      setData(response.data);
    } catch (err) {
      console.error("Learning DNA error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load your learning profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLearningDNA();
  }, []);

  const topics = data?.topicPerformance || [];
  const statistics = data?.statistics || {};

  const strongestTopic = topics.length
    ? [...topics].sort((a, b) => b.percentage - a.percentage)[0]
    : null;

  const weakTopics = topics.filter(topic => topic.percentage < 50);

  const averagePerformance = statistics.averagePerformance;
  const streak = statistics.learningStreakDays ?? 0;

  const getPerformanceLabel = percentage => {
    if (percentage >= 80) return "Strong performance";
    if (percentage >= 50) return "Developing";
    return "Needs improvement";
  };

  const getTopicStyle = percentage => {
    if (percentage >= 80) {
      return {
        color: "text-emerald-400",
        bar: "bg-emerald-400",
        border: "border-emerald-400/20",
        surface: "bg-emerald-400/10"
      };
    }

    if (percentage >= 50) {
      return {
        color: "text-cyan-400",
        bar: "bg-cyan-400",
        border: "border-cyan-400/20",
        surface: "bg-cyan-400/10"
      };
    }

    return {
      color: "text-violet-400",
      bar: "bg-violet-400",
      border: "border-violet-400/20",
      surface: "bg-violet-400/10"
    };
  };

  const safePercentage = value =>
    Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] px-4 py-7 text-white sm:px-6 lg:px-9">

      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-700/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-96 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-medium tracking-wide text-violet-300">
              <Dna size={14} />
              YOUR LEARNING IDENTITY
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Learning{" "}
              <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
                DNA
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Discover your learning strengths, understand your
              performance and explore your growth journey.
            </p>
          </div>

          <button
            onClick={fetchLearningDNA}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-violet-400/40 hover:bg-violet-400/10 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        {/* Identity hero */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-400/15 bg-gradient-to-br from-[#21183b] via-[#15152c] to-[#101b2c] p-7 shadow-[0_20px_70px_rgba(0,0,0,0.3)] sm:p-10">

          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-violet-500/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

          <div className="relative flex flex-col items-center gap-8 md:flex-row md:text-left">

            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full border border-violet-300/30 bg-gradient-to-br from-violet-500/25 to-indigo-500/10 shadow-[0_0_60px_rgba(139,92,246,0.2)]">
              <div className="absolute inset-2 rounded-full border border-violet-300/15" />
              <div className="absolute inset-5 rounded-full border border-cyan-300/10" />
              <Dna size={62} strokeWidth={1.3} className="text-violet-300" />
              <Sparkles size={19} className="absolute right-3 top-3 text-cyan-300" />
            </div>

            <div className="max-w-2xl text-center md:text-left">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                <Activity size={13} />
                PERSONAL LEARNING PROFILE
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Your Unique Learning Identity
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                Your learning DNA is built from your actual assessment
                performance, topic mastery and recorded learning activity.
                Every completed assessment helps reveal more about your
                learning journey.
              </p>
            </div>

          </div>
        </section>

        {/* Loading and error */}
        {loading ? (
          <div className="mt-8 flex min-h-60 flex-col items-center justify-center">
            <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-4">
              <RefreshCw size={27} className="animate-spin text-violet-400" />
            </div>
            <p className="mt-4 text-sm text-slate-400">
              Analyzing your learning profile...
            </p>
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-rose-400/20 bg-[#171321] p-8 text-center">
            <AlertCircle size={34} className="mx-auto text-rose-400" />
            <p className="mt-4 text-sm text-rose-300">{error}</p>
            <button
              onClick={fetchLearningDNA}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium transition hover:bg-violet-500"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Profile cards */}
            <section className="mt-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl border border-violet-400/20 bg-violet-400/10 p-2">
                  <Brain size={19} className="text-violet-300" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">
                    Your Learning Profile
                  </h2>
                  <p className="text-xs text-slate-500">
                    Insights from your recorded learning activity
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <ProfileCard
                  icon={Brain}
                  title="Learning Strength"
                  value={strongestTopic ? strongestTopic.topicName : "Awaiting data"}
                  description={
                    strongestTopic
                      ? `${strongestTopic.percentage}% topic performance`
                      : "Complete topic-linked assessments."
                  }
                  accent="violet"
                />

                <ProfileCard
                  icon={Target}
                  title="Assessment Performance"
                  value={
                    averagePerformance !== null &&
                    averagePerformance !== undefined
                      ? `${averagePerformance}%`
                      : "—"
                  }
                  description="Average of completed assessment scores."
                  accent="cyan"
                />

                <ProfileCard
                  icon={Clock}
                  title="Learning Consistency"
                  value={`${streak} ${streak === 1 ? "Day" : "Days"}`}
                  description="Consecutive days with assessment submissions."
                  accent="pink"
                />

                <ProfileCard
                  icon={TrendingUp}
                  title="Growth Pattern"
                  value="Building profile"
                  description="More chronological assessment data is needed."
                  accent="emerald"
                />

              </div>
            </section>

            {/* AI report */}
            <section className="mt-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#151529] to-[#101323] p-5 shadow-[0_15px_50px_rgba(0,0,0,0.2)] sm:p-7">

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-violet-400/20 bg-violet-400/10 p-2.5">
                    <Activity size={21} className="text-violet-300" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">
                      AI Learning DNA Report
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Your performance analysis and growth insights
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs text-violet-300">
                  <Sparkles size={13} />
                  Learning insights
                </span>
              </div>

              {topics.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center text-center">
                  <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-4">
                    <Sparkles size={34} className="text-violet-300" />
                  </div>

                  <h3 className="mt-5 font-semibold">
                    More learning data needed
                  </h3>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                    Complete assessments containing topic-linked questions
                    to discover your learning strengths and improvement areas.
                  </p>
                </div>
              ) : (
                <div className="mt-7 space-y-6">

                  {/* Strongest topic */}
                  <div className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-gradient-to-r from-emerald-500/[0.09] to-transparent p-5">
                    <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-emerald-500/10 blur-3xl" />

                    <div className="relative flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-emerald-300">
                          <Trophy size={20} />
                          <h3 className="font-semibold">
                            Your Strongest Topic
                          </h3>
                        </div>

                        <p className="mt-3 text-xl font-bold text-white">
                          {strongestTopic.topicName}
                        </p>

                        <p className="mt-1 text-sm text-emerald-300">
                          {strongestTopic.percentage}% — {getPerformanceLabel(strongestTopic.percentage)}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                        <Trophy size={29} className="text-emerald-300" />
                      </div>
                    </div>
                  </div>

                  {/* Topic performance */}
                  <div className="rounded-2xl border border-white/[0.07] bg-[#0c0e1d]/70 p-5 sm:p-6">
                    <div className="mb-6 flex items-center gap-2">
                      <ChartNoAxesCombined size={19} className="text-violet-300" />
                      <h3 className="font-semibold">
                        Your Topic Performance
                      </h3>
                    </div>

                    <div className="space-y-6">
                      {topics.map(topic => {
                        const style = getTopicStyle(topic.percentage);

                        return (
                          <div key={topic.topicId}>
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                              <span className="text-sm font-medium text-slate-200">
                                {topic.topicName}
                              </span>

                              <span className={`text-sm font-bold ${style.color}`}>
                                {topic.percentage}%
                              </span>
                            </div>

                            <div className="h-2.5 overflow-hidden rounded-full bg-[#080a16]">
                              <div
                                className={`h-full rounded-full ${style.bar} transition-all duration-700`}
                                style={{
                                  width: `${safePercentage(topic.percentage)}%`
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Improvement opportunities */}
                  <div className="rounded-2xl border border-rose-400/15 bg-rose-400/[0.04] p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-2">
                        <AlertCircle size={19} className="text-rose-300" />
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          Improvement Opportunities
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Topics that need additional practice
                        </p>
                      </div>
                    </div>

                    {weakTopics.length > 0 ? (
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {weakTopics.map(topic => (
                          <div
                            key={topic.topicId}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#10111f] p-4"
                          >
                            <span className="text-sm text-slate-300">
                              {topic.topicName}
                            </span>
                            <span className="shrink-0 text-sm font-bold text-rose-300">
                              {topic.percentage}%
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-slate-400">
                        No topics currently fall below 50%.
                      </p>
                    )}
                  </div>

                  {/* Growth insight */}
                  <div className="rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.04] p-5">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={19} className="text-cyan-300" />
                      <h3 className="font-semibold">
                        Growth Insight
                      </h3>
                    </div>

                    <p className="mt-3 text-sm leading-7 text-slate-400">
                      Your current profile summarizes available assessment
                      performance. A reliable improvement trend requires
                      chronological topic-wise results over multiple
                      assessment periods.
                    </p>
                  </div>

                </div>
              )}
            </section>
          </>
        )}

        <div className="mt-7 flex items-center justify-center gap-2 pb-4 text-xs text-slate-600">
          <Sparkles size={13} />
          Understand your strengths. Discover your potential.
          <ArrowUpRight size={13} />
        </div>

      </div>
    </div>
  );
}

function ProfileCard({ icon: Icon, title, value, description, accent }) {
  const accents = {
    violet: {
      border: "border-violet-400/15",
      icon: "text-violet-300",
      iconBg: "border-violet-400/20 bg-violet-400/10",
      glow: "bg-violet-500/10"
    },
    cyan: {
      border: "border-cyan-400/15",
      icon: "text-cyan-300",
      iconBg: "border-cyan-400/20 bg-cyan-400/10",
      glow: "bg-cyan-500/10"
    },
    pink: {
      border: "border-pink-400/15",
      icon: "text-pink-300",
      iconBg: "border-pink-400/20 bg-pink-400/10",
      glow: "bg-pink-500/10"
    },
    emerald: {
      border: "border-emerald-400/15",
      icon: "text-emerald-300",
      iconBg: "border-emerald-400/20 bg-emerald-400/10",
      glow: "bg-emerald-500/10"
    }
  };

  const style = accents[accent];

  return (
    <div className={`group relative min-w-0 overflow-hidden rounded-2xl border ${style.border} bg-gradient-to-br from-[#19192d] to-[#101222] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(0,0,0,0.25)]`}>
      <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${style.glow} blur-2xl transition group-hover:scale-150`} />

      <div className="relative">
        <div className={`inline-flex rounded-xl border p-3 ${style.iconBg}`}>
          <Icon size={23} className={style.icon} />
        </div>

        <p className="mt-5 text-sm text-slate-400">
          {title}
        </p>

        <h3 className="mt-2 break-words text-xl font-bold text-white">
          {value}
        </h3>

        <p className="mt-2 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

export default LearningDNA;
