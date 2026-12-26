
import { useEffect, useState } from "react";
import {
  Network,
  Sparkles,
  CircleDot,
  Target,
  Trophy,
  RefreshCw,
  BookOpen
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

      const topicData =
        response.data?.topicPerformance || [];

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
        bg: "bg-emerald-500",
        border: "border-emerald-500/30",
        icon: Trophy
      };
    }

    if (percentage >= 50) {
      return {
        label: "Developing",
        color: "text-blue-400",
        bg: "bg-blue-500",
        border: "border-blue-500/30",
        icon: Target
      };
    }

    return {
      label: "Emerging",
      color: "text-violet-400",
      bg: "bg-violet-500",
      border: "border-violet-500/30",
      icon: CircleDot
    };
  };

  const emerging = topics.filter(
    (topic) => topic.percentage < 50
  );

  const developing = topics.filter(
    (topic) =>
      topic.percentage >= 50 && topic.percentage < 80
  );

  const mastered = topics.filter(
    (topic) => topic.percentage >= 80
  );

  const averageMastery = topics.length
    ? Math.round(
        topics.reduce(
          (total, topic) => total + topic.percentage,
          0
        ) / topics.length
      )
    : 0;

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white md:p-10">

      <header className="mb-10">
        <p className="text-sm text-violet-400">
          YOUR KNOWLEDGE MAP
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Knowledge Constellation
        </h1>

        <p className="mt-2 text-slate-400">
          Explore your knowledge, discover connections and track topic mastery.
        </p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-slate-900 p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              Your Learning Universe
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              A visual map of your learning journey.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-violet-400">
            <Sparkles size={17} />
            Performance-based insights
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-80 items-center justify-center text-slate-400">
            <RefreshCw className="mr-2 animate-spin" size={20} />
            Loading your knowledge map...
          </div>
        ) : error ? (
          <div className="flex min-h-80 flex-col items-center justify-center text-center">
            <p className="text-red-400">{error}</p>

            <button
              onClick={fetchKnowledgeData}
              className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm hover:bg-violet-500"
            >
              Try Again
            </button>
          </div>
        ) : topics.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center text-center">
            <Network size={45} className="text-violet-400" />

            <h3 className="mt-4 font-semibold">
              Your Knowledge Universe
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Complete assessments with topic-linked questions to discover your topic mastery.
            </p>
          </div>
        ) : (
          <>
            <div className="relative mt-8 overflow-hidden rounded-xl border border-white/5 bg-slate-950 p-6">

              <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-500/10" />

              <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-500/10" />

              <div className="relative z-10 flex min-h-56 flex-wrap items-center justify-center gap-5">

                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border border-violet-400/40 bg-violet-500/10">
                  <Network size={27} className="text-violet-400" />
                  <span className="mt-1 text-xs font-semibold">
                    {averageMastery}%
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Mastery
                  </span>
                </div>

                {topics.map((topic) => {
                  const mastery = getMastery(topic.percentage);
                  const Icon = mastery.icon;

                  return (
                    <div
                      key={topic.topicId}
                      className={`flex min-w-32 flex-col items-center rounded-xl border ${mastery.border} bg-slate-900 p-4 text-center transition hover:scale-105`}
                    >
                      <Icon className={mastery.color} size={25} />

                      <p className="mt-2 max-w-36 text-sm font-semibold">
                        {topic.topicName}
                      </p>

                      <p className={`mt-1 text-lg font-bold ${mastery.color}`}>
                        {topic.percentage}%
                      </p>

                      <span className="text-xs text-slate-400">
                        {mastery.label}
                      </span>
                    </div>
                  );
                })}

              </div>
            </div>

            <div className="mt-5 text-center text-sm text-slate-400">
              {topics.length} topic{topics.length !== 1 ? "s" : ""} mapped from your assessment results.
            </div>
          </>
        )}
      </section>

      <section className="mt-6 grid gap-5 md:grid-cols-3">

        <div className="rounded-xl border border-violet-500/20 bg-slate-900 p-5">
          <CircleDot className="text-violet-400" />

          <h3 className="mt-3 font-semibold">Emerging</h3>

          <p className="mt-1 text-2xl font-bold text-violet-400">
            {emerging.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Topics with performance below 50%.
          </p>
        </div>

        <div className="rounded-xl border border-blue-500/20 bg-slate-900 p-5">
          <Target className="text-blue-400" />

          <h3 className="mt-3 font-semibold">Developing</h3>

          <p className="mt-1 text-2xl font-bold text-blue-400">
            {developing.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Topics with performance between 50% and 79%.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/20 bg-slate-900 p-5">
          <Trophy className="text-emerald-400" />

          <h3 className="mt-3 font-semibold">Mastered</h3>

          <p className="mt-1 text-2xl font-bold text-emerald-400">
            {mastered.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Topics with performance of 80% or higher.
          </p>
        </div>

      </section>

      {topics.length > 0 && (
        <section className="mt-6 rounded-xl border border-white/10 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold">
            Topic Mastery Details
          </h2>

          <div className="mt-5 space-y-5">
            {topics.map((topic) => {
              const mastery = getMastery(topic.percentage);

              return (
                <div key={topic.topicId}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">
                      {topic.topicName}
                    </span>

                    <span className={`text-sm font-semibold ${mastery.color}`}>
                      {topic.percentage}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${mastery.bg} transition-all`}
                      style={{
                        width: `${Math.min(100, Math.max(0, topic.percentage))}%`
                      }}
                    />
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    {topic.questionsAttempted} questions evaluated · {mastery.label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
}

export default KnowledgeConstellation;
