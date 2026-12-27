
import { useEffect, useState } from "react";
import {
  Brain,
  Sparkles,
  Target,
  BookOpen,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Zap,
  ShieldCheck,
  Lightbulb
} from "lucide-react";
import api from "../services/api";

function RecoveryPath() {
  const [weakTopics, setWeakTopics] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRecoveryData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/progress/dashboard");

      setWeakTopics(response.data?.weakTopics || []);
      setRecommendations(response.data?.recommendations || []);
    } catch (err) {
      console.error("Recovery path error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load your recovery plan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecoveryData();
  }, []);

  const getRecoverySteps = percentage => {
    if (percentage < 25) {
      return [
        "Revisit the topic's fundamental concepts.",
        "Study the recommended learning materials.",
        "Practice basic questions before attempting advanced questions.",
        "Retake a relevant assessment to measure improvement."
      ];
    }

    return [
      "Review concepts where you lost marks.",
      "Study the recommended learning materials.",
      "Practice topic-related questions.",
      "Retake a relevant assessment to improve your score."
    ];
  };

  const safePercentage = value =>
    Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] px-4 py-7 text-white sm:px-6 lg:px-9">

      {/* Ambient background */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-rose-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-96 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1.5 text-xs font-medium tracking-wide text-rose-300">
              <Sparkles size={14} />
              PERSONALIZED IMPROVEMENT
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              AI{" "}
              <span className="bg-gradient-to-r from-rose-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                Recovery Path
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Turn learning difficulties into opportunities for growth.
              Discover what needs attention and follow a clear path forward.
            </p>
          </div>

          <button
            onClick={fetchRecoveryData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-violet-400/40 hover:bg-violet-400/10 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        {/* Coach hero */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-400/15 bg-gradient-to-br from-[#251832] via-[#17152d] to-[#101a2a] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.3)] sm:p-9">

          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-violet-500/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-rose-500/10 blur-[100px]" />

          <div className="relative flex flex-col gap-7 md:flex-row md:items-center">

            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center self-center rounded-3xl border border-violet-300/25 bg-gradient-to-br from-violet-500/25 to-rose-500/10 shadow-[0_0_45px_rgba(139,92,246,0.18)] md:self-auto">
              <Brain size={43} className="text-violet-300" />
              <Sparkles size={18} className="absolute -right-2 -top-2 text-cyan-300" />
            </div>

            <div className="max-w-3xl text-center md:text-left">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                <Zap size={13} />
                YOUR PERSONAL LEARNING COACH
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Every weakness is a chance to grow.
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                Lumora analyzes your completed assessment results,
                identifies topics below 50% and recommends relevant
                published learning materials with a step-by-step
                improvement plan.
              </p>
            </div>

          </div>

          <div className="relative mt-7 grid gap-3 border-t border-white/[0.08] pt-6 sm:grid-cols-3">

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-2.5">
                <Target size={20} className="text-rose-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">Detect</p>
                <p className="text-xs text-slate-500">Find weak topics</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-2.5">
                <BookOpen size={20} className="text-cyan-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">Learn</p>
                <p className="text-xs text-slate-500">Explore resources</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-2.5">
                <TrendingUp size={20} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">Improve</p>
                <p className="text-xs text-slate-500">Practice and grow</p>
              </div>
            </div>

          </div>
        </section>

        {/* Feature cards */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">

          <FeatureCard
            icon={Target}
            title="Weak Topic Detection"
            description="Identify topics where your performance is below 50%."
            accent="rose"
          />

          <FeatureCard
            icon={BookOpen}
            title="Smart Learning Resources"
            description="Find published study materials linked to your weak topics."
            accent="cyan"
          />

          <FeatureCard
            icon={RefreshCw}
            title="Practice & Recovery"
            description="Follow structured steps and practice to improve your performance."
            accent="emerald"
          />

        </section>

        {/* Loading */}
        {loading ? (
          <div className="mt-8 flex min-h-64 flex-col items-center justify-center">
            <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-4">
              <RefreshCw size={27} className="animate-spin text-violet-400" />
            </div>
            <p className="mt-4 text-sm text-slate-400">
              Analyzing your learning performance...
            </p>
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-rose-400/20 bg-[#171321] p-8 text-center">
            <AlertCircle size={34} className="mx-auto text-rose-400" />
            <p className="mt-4 text-sm text-rose-300">{error}</p>
            <button
              onClick={fetchRecoveryData}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium transition hover:bg-violet-500"
            >
              Try Again
            </button>
          </div>
        ) : weakTopics.length === 0 ? (
          <section className="relative mt-8 flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#10251f] to-[#101525] p-8 text-center">

            <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-emerald-500/10 blur-[90px]" />

            <div className="relative rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5">
              <CheckCircle2 size={43} className="text-emerald-300" />
            </div>

            <h2 className="relative mt-5 text-2xl font-bold">
              Great progress!
            </h2>

            <p className="relative mt-3 max-w-lg text-sm leading-6 text-slate-400">
              No topics currently require recovery. Keep completing
              assessments to track your learning progress.
            </p>

            <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-300">
              <ShieldCheck size={14} />
              All topics are on track
            </div>

          </section>
        ) : (
          <section className="mt-9">

            {/* Section heading */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-2">
                    <Target size={19} className="text-rose-300" />
                  </div>
                  <h2 className="text-xl font-bold">
                    Your Recovery Plan
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-400">
                  {weakTopics.length} topic(s) need additional attention.
                </p>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2 text-xs text-rose-300">
                <AlertCircle size={14} />
                Focus areas identified
              </span>
            </div>

            <div className="space-y-6">
              {weakTopics.map(topic => {
                const resources = recommendations.filter(
                  item =>
                    item.topic?._id === topic.topicId ||
                    item.topic?.toString() === topic.topicId
                );

                const steps = getRecoverySteps(topic.percentage);

                return (
                  <article
                    key={topic.topicId}
                    className="overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#171625] to-[#101322] shadow-[0_15px_50px_rgba(0,0,0,0.2)]"
                  >

                    {/* Topic header */}
                    <div className="relative overflow-hidden border-b border-white/[0.07] p-5 sm:p-7">

                      <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-rose-500/[0.07] blur-[70px]" />

                      <div className="relative flex flex-wrap items-center justify-between gap-5">
                        <div className="flex items-center gap-4">
                          <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-3">
                            <AlertCircle size={24} className="text-rose-300" />
                          </div>

                          <div>
                            <h3 className="text-lg font-bold">
                              {topic.topicName}
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                              Needs improvement
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-3xl font-bold text-rose-300">
                            {topic.percentage}%
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Current performance
                          </p>
                        </div>
                      </div>

                      <div className="relative mt-6">
                        <div className="mb-2 flex justify-between text-xs text-slate-500">
                          <span>Current progress</span>
                          <span>100%</span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-[#090b17]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 shadow-[0_0_15px_rgba(244,63,94,0.25)] transition-all duration-700"
                            style={{
                              width: `${safePercentage(topic.percentage)}%`
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-2">

                      {/* Recovery steps */}
                      <div>
                        <div className="mb-5 flex items-center gap-3">
                          <div className="rounded-xl border border-violet-400/20 bg-violet-400/10 p-2">
                            <TrendingUp size={19} className="text-violet-300" />
                          </div>

                          <div>
                            <h4 className="font-semibold">
                              Recommended Recovery Steps
                            </h4>
                            <p className="mt-1 text-xs text-slate-500">
                              Your step-by-step improvement plan
                            </p>
                          </div>
                        </div>

                        <div className="relative space-y-4 pl-2">
                          <div className="absolute bottom-5 left-[17px] top-5 w-px bg-gradient-to-b from-violet-400/50 to-transparent" />

                          {steps.map((step, index) => (
                            <div
                              key={index}
                              className="relative flex items-start gap-4"
                            >
                              <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-[#211a39] text-xs font-bold text-violet-300">
                                {index + 1}
                              </div>

                              <p className="pt-1 text-sm leading-6 text-slate-300">
                                {step}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Resources */}
                      <div>
                        <div className="mb-5 flex items-center gap-3">
                          <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-2">
                            <BookOpen size={19} className="text-cyan-300" />
                          </div>

                          <div>
                            <h4 className="font-semibold">
                              Recommended Learning Materials
                            </h4>
                            <p className="mt-1 text-xs text-slate-500">
                              Published resources for this topic
                            </p>
                          </div>
                        </div>

                        {resources.length === 0 ? (
                          <div className="flex min-h-36 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0b0e1c]/70 p-5 text-center">
                            <BookOpen size={27} className="text-slate-600" />
                            <p className="mt-3 text-sm text-slate-400">
                              No learning materials available
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-600">
                              Published materials for this topic will appear here.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {resources.map(resource => (
                              <div
                                key={resource._id}
                                className="group rounded-2xl border border-white/[0.07] bg-[#0c1020]/80 p-4 transition hover:border-cyan-400/20 hover:bg-[#11182a]"
                              >
                                <div className="flex items-start gap-3">
                                  <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/10 p-2">
                                    <BookOpen size={18} className="text-cyan-300" />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <h5 className="font-semibold text-slate-200">
                                      {resource.title}
                                    </h5>

                                    {resource.description && (
                                      <p className="mt-1 text-sm leading-6 text-slate-500">
                                        {resource.description}
                                      </p>
                                    )}

                                    <span className="mt-3 inline-flex rounded-full border border-violet-400/15 bg-violet-400/[0.07] px-2.5 py-1 text-xs capitalize text-violet-300">
                                      {resource.type}
                                    </span>

                                    {resource.resourceUrl && (
                                      <a
                                        href={resource.resourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-3 flex items-center gap-2 text-sm font-medium text-cyan-300 transition hover:text-cyan-200"
                                      >
                                        Open learning material
                                        <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <div className="mt-9 flex items-center justify-center gap-2 pb-4 text-xs text-slate-600">
          <Lightbulb size={14} />
          Progress, not perfection. Every step forward matters.
        </div>

      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, accent }) {
  const styles = {
    rose: {
      border: "border-rose-400/15",
      icon: "text-rose-300",
      iconBg: "border-rose-400/20 bg-rose-400/10",
      glow: "bg-rose-500/10"
    },
    cyan: {
      border: "border-cyan-400/15",
      icon: "text-cyan-300",
      iconBg: "border-cyan-400/20 bg-cyan-400/10",
      glow: "bg-cyan-500/10"
    },
    emerald: {
      border: "border-emerald-400/15",
      icon: "text-emerald-300",
      iconBg: "border-emerald-400/20 bg-emerald-400/10",
      glow: "bg-emerald-500/10"
    }
  };

  const style = styles[accent];

  return (
    <div className={`group relative overflow-hidden rounded-2xl border ${style.border} bg-gradient-to-br from-[#19192d] to-[#101222] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(0,0,0,0.25)]`}>
      <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${style.glow} blur-2xl transition group-hover:scale-150`} />

      <div className="relative">
        <div className={`inline-flex rounded-xl border p-3 ${style.iconBg}`}>
          <Icon size={23} className={style.icon} />
        </div>

        <h3 className="mt-5 font-semibold text-slate-100">
          {title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

export default RecoveryPath;
