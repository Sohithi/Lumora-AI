
import { useEffect, useState } from "react";
import {
  Network,
  Sparkles,
  CircleDot,
  Target,
  Trophy,
  RefreshCw,
  BookOpen,
  ArrowUpRight
} from "lucide-react";
import api from "../services/api";

function KnowledgeConstellation() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchKnowledgeData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/progress/dashboard");
      const topicData = response.data?.topicPerformance || [];

      setTopics(topicData);
    } catch (err) {
      console.error("Knowledge constellation error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load your learning data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKnowledgeData();
  }, []);

  const getMastery = (percentage) => {
    if (percentage >= 80) {
      return {
        label: "Mastered",
        color: "text-emerald-400",
        bg: "bg-emerald-400",
        border: "border-emerald-400/20",
        surface: "bg-emerald-400/10",
        icon: Trophy
      };
    }

    if (percentage >= 50) {
      return {
        label: "Developing",
        color: "text-cyan-400",
        bg: "bg-cyan-400",
        border: "border-cyan-400/20",
        surface: "bg-cyan-400/10",
        icon: Target
      };
    }

    return {
      label: "Emerging",
      color: "text-violet-400",
      bg: "bg-violet-400",
      border: "border-violet-400/20",
      surface: "bg-violet-400/10",
      icon: CircleDot
    };
  };

  const emerging = topics.filter(topic => topic.percentage < 50);
  const developing = topics.filter(
    topic => topic.percentage >= 50 && topic.percentage < 80
  );
  const mastered = topics.filter(topic => topic.percentage >= 80);

  const averageMastery = topics.length
    ? Math.round(
        topics.reduce((total, topic) => total + topic.percentage, 0) /
        topics.length
      )
    : 0;

  const safePercentage = value =>
    Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] px-4 py-7 text-white sm:px-6 lg:px-9">

      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-700/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-80 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-medium tracking-wide text-violet-300">
              <Sparkles size={14} />
              YOUR LEARNING INTELLIGENCE
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Knowledge{" "}
              <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
                Constellation
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Explore your knowledge universe, discover your strengths
              and understand how your skills are evolving.
            </p>
          </div>

          <button
            onClick={fetchKnowledgeData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-violet-400/40 hover:bg-violet-400/10 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        {/* Main constellation panel */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-[#17152b] via-[#111326] to-[#0d1728] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.3)] sm:p-7">

          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-violet-600/10 blur-[90px]" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-xl border border-violet-400/20 bg-violet-400/10 p-2.5">
                  <Network size={19} className="text-violet-300" />
                </div>
                <h2 className="text-lg font-semibold">
                  Your Learning Universe
                </h2>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Your performance visualized as a knowledge network.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.07] px-3 py-2 text-xs text-cyan-300">
              <Sparkles size={14} />
              Performance-based insights
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-80 flex-col items-center justify-center">
              <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-4">
                <RefreshCw size={27} className="animate-spin text-violet-400" />
              </div>
              <p className="mt-4 text-sm text-slate-400">
                Mapping your knowledge universe...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-80 flex-col items-center justify-center text-center">
              <CircleDot size={38} className="text-rose-400" />
              <p className="mt-4 text-sm text-rose-300">{error}</p>
              <button
                onClick={fetchKnowledgeData}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium transition hover:bg-violet-500"
              >
                Try Again
              </button>
            </div>
          ) : topics.length === 0 ? (
            <div className="flex min-h-80 flex-col items-center justify-center text-center">
              <div className="rounded-3xl border border-violet-400/20 bg-violet-400/10 p-5">
                <Network size={42} className="text-violet-300" />
              </div>
              <h3 className="mt-5 text-lg font-semibold">
                Your universe is waiting
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                Complete assessments with topic-linked questions to
                discover your topic mastery and build your knowledge map.
              </p>
            </div>
          ) : (
            <>
              {/* Knowledge map */}
              <div className="relative mt-8 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#090c1a]/80 p-5 sm:p-8">

                <div className="pointer-events-none absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(167,139,250,0.25) 1px, transparent 1px)",
                    backgroundSize: "25px 25px"
                  }}
                />

                <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/10" />
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/10" />

                <div className="relative z-10 flex min-h-64 flex-wrap items-center justify-center gap-5 sm:gap-7">

                  <div className="relative flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border border-violet-300/40 bg-gradient-to-br from-violet-500/25 to-indigo-500/10 shadow-[0_0_45px_rgba(139,92,246,0.2)]">
                    <div className="absolute inset-1 rounded-full border border-violet-300/10" />
                    <Network size={27} className="text-violet-300" />
                    <span className="mt-1 text-xl font-bold">
                      {averageMastery}%
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-slate-400">
                      Mastery
                    </span>
                  </div>

                  {topics.map(topic => {
                    const mastery = getMastery(topic.percentage);
                    const Icon = mastery.icon;

                    return (
                      <div
                        key={topic.topicId}
                        className={`group flex min-w-36 flex-col items-center rounded-2xl border ${mastery.border} ${mastery.surface} px-5 py-5 text-center shadow-lg backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_0_30px_rgba(139,92,246,0.12)]`}
                      >
                        <div className="rounded-xl border border-white/[0.07] bg-[#0b0d1c]/70 p-3 transition group-hover:scale-110">
                          <Icon size={23} className={mastery.color} />
                        </div>

                        <p className="mt-3 max-w-40 text-sm font-semibold text-slate-200">
                          {topic.topicName}
                        </p>

                        <p className={`mt-1 text-2xl font-bold ${mastery.color}`}>
                          {topic.percentage}%
                        </p>

                        <span className="mt-1 text-xs text-slate-400">
                          {mastery.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span>{topics.length} topics mapped</span>
                <span className="hidden text-slate-700 sm:inline">•</span>
                <span>Based on your assessment results</span>
              </div>
            </>
          )}
        </section>

        {/* Mastery summary */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <div className="group relative overflow-hidden rounded-2xl border border-violet-400/15 bg-[#141225] p-5 transition hover:border-violet-400/35">
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-500/10 blur-2xl transition group-hover:bg-violet-500/20" />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Emerging Skills</p>
                <p className="mt-3 text-3xl font-bold text-violet-300">
                  {emerging.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Performance below 50%
                </p>
              </div>
              <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-3">
                <CircleDot size={25} className="text-violet-300" />
              </div>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-cyan-400/15 bg-[#101b28] p-5 transition hover:border-cyan-400/35">
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-cyan-500/10 blur-2xl transition group-hover:bg-cyan-500/20" />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Developing Skills</p>
                <p className="mt-3 text-3xl font-bold text-cyan-300">
                  {developing.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Performance between 50% and 79%
                </p>
              </div>
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3">
                <Target size={25} className="text-cyan-300" />
              </div>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-emerald-400/15 bg-[#10201f] p-5 transition hover:border-emerald-400/35 sm:col-span-2 xl:col-span-1">
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl transition group-hover:bg-emerald-500/20" />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">Mastered Skills</p>
                <p className="mt-3 text-3xl font-bold text-emerald-300">
                  {mastered.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Performance of 80% or higher
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3">
                <Trophy size={25} className="text-emerald-300" />
              </div>
            </div>
          </div>
        </section>

        {/* Topic mastery details */}
        {topics.length > 0 && (
          <section className="mt-6 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#151529] to-[#101323] p-5 shadow-[0_15px_50px_rgba(0,0,0,0.2)] sm:p-7">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen size={19} className="text-violet-300" />
                  <h2 className="text-lg font-semibold">
                    Topic Mastery Details
                  </h2>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  Track your progress across every evaluated topic.
                </p>
              </div>

              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-400">
                {topics.length} topics
              </span>
            </div>

            <div className="mt-7 space-y-6">
              {topics.map(topic => {
                const mastery = getMastery(topic.percentage);

                return (
                  <div key={topic.topicId}>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-200">
                          {topic.topicName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {topic.questionsAttempted} questions evaluated
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`rounded-full border ${mastery.border} ${mastery.surface} px-2.5 py-1 text-xs ${mastery.color}`}>
                          {mastery.label}
                        </span>
                        <span className={`text-sm font-bold ${mastery.color}`}>
                          {topic.percentage}%
                        </span>
                      </div>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-[#090c19]">
                      <div
                        className={`h-full rounded-full ${mastery.bg} shadow-[0_0_12px_rgba(139,92,246,0.25)] transition-all duration-700`}
                        style={{
                          width: `${safePercentage(topic.percentage)}%`
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="mt-7 flex items-center justify-center gap-2 pb-4 text-xs text-slate-600">
          <Sparkles size={13} />
          Every assessment adds another star to your learning universe.
          <ArrowUpRight size={13} />
        </div>

      </div>
    </div>
  );
}

export default KnowledgeConstellation;
