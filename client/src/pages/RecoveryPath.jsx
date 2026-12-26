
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
  ArrowRight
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

  const getRecoverySteps = (percentage) => {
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

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white md:p-10">

      <header className="mb-10">
        <p className="text-sm text-violet-400">
          PERSONALIZED IMPROVEMENT
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          AI Recovery Path
        </h1>

        <p className="mt-2 text-slate-400">
          Turn learning difficulties into opportunities for growth.
        </p>
      </header>

      <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-slate-900 p-7">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/20 p-3">
            <Brain size={30} className="text-violet-400" />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              Your Personal Learning Coach
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Recovery suggestions based on your actual assessment performance.
            </p>
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300">
          Lumora analyzes your completed assessment results, identifies
          topics below 50% and recommends relevant published learning
          materials with a step-by-step improvement plan.
        </p>

      </section>

      <section className="mt-8 grid gap-5 md:grid-cols-3">

        <div className="rounded-xl border border-white/10 bg-slate-900 p-6">
          <Target className="text-red-400" size={26} />

          <h3 className="mt-4 font-semibold">
            Weak Topic Detection
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Identify topics where your performance is below 50%.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-900 p-6">
          <BookOpen className="text-blue-400" size={26} />

          <h3 className="mt-4 font-semibold">
            Smart Learning Resources
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Find published study materials linked to your weak topics.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-900 p-6">
          <RefreshCw className="text-emerald-400" size={26} />

          <h3 className="mt-4 font-semibold">
            Practice & Recovery
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Follow structured steps and practice to improve your performance.
          </p>
        </div>

      </section>

      {loading ? (
        <div className="mt-8 flex min-h-48 items-center justify-center text-slate-400">
          <RefreshCw className="mr-2 animate-spin" size={20} />
          Analyzing your learning performance...
        </div>
      ) : error ? (
        <div className="mt-8 rounded-xl border border-red-500/20 bg-slate-900 p-6 text-center">
          <p className="text-red-400">{error}</p>

          <button
            onClick={fetchRecoveryData}
            className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm hover:bg-violet-500"
          >
            Try Again
          </button>
        </div>
      ) : weakTopics.length === 0 ? (
        <section className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-slate-900 p-8 text-center">

          <CheckCircle2 size={42} className="text-emerald-400" />

          <h2 className="mt-5 text-xl font-semibold">
            Great progress!
          </h2>

          <p className="mt-2 max-w-lg text-sm text-slate-400">
            No topics currently require recovery. Keep completing assessments
            to track your learning progress.
          </p>

        </section>
      ) : (
        <section className="mt-8">

          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                Your Recovery Plan
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {weakTopics.length} topic(s) need additional attention.
              </p>
            </div>

            <Sparkles className="text-violet-400" />
          </div>

          <div className="space-y-6">
            {weakTopics.map((topic) => {
              const resources = recommendations.filter(
                (item) =>
                  item.topic?._id === topic.topicId ||
                  item.topic?.toString() === topic.topicId
              );

              return (
                <div
                  key={topic.topicId}
                  className="rounded-2xl border border-white/10 bg-slate-900 p-6"
                >

                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-red-500/10 p-3">
                        <AlertCircle className="text-red-400" />
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold">
                          {topic.topicName}
                        </h3>

                        <p className="text-sm text-slate-500">
                          Needs improvement
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-red-400">
                        {topic.percentage}%
                      </p>

                      <p className="text-xs text-slate-500">
                        Current performance
                      </p>
                    </div>

                  </div>

                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-red-500"
                      style={{
                        width: `${Math.min(100, Math.max(0, topic.percentage))}%`
                      }}
                    />
                  </div>

                  <div className="mt-6">
                    <h4 className="flex items-center gap-2 font-semibold">
                      <TrendingUp size={18} className="text-violet-400" />
                      Recommended Recovery Steps
                    </h4>

                    <ol className="mt-4 space-y-3">
                      {getRecoverySteps(topic.percentage).map(
                        (step, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-3 text-sm text-slate-300"
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs text-violet-400">
                              {index + 1}
                            </span>

                            {step}
                          </li>
                        )
                      )}
                    </ol>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <h4 className="flex items-center gap-2 font-semibold">
                      <BookOpen size={18} className="text-blue-400" />
                      Recommended Learning Materials
                    </h4>

                    {resources.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">
                        No published learning materials are currently available
                        for this topic.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {resources.map((resource) => (
                          <div
                            key={resource._id}
                            className="rounded-lg border border-white/10 bg-slate-950 p-4"
                          >
                            <div className="flex items-start gap-3">
                              <BookOpen
                                size={19}
                                className="mt-1 shrink-0 text-blue-400"
                              />

                              <div>
                                <h5 className="font-medium">
                                  {resource.title}
                                </h5>

                                {resource.description && (
                                  <p className="mt-1 text-sm text-slate-500">
                                    {resource.description}
                                  </p>
                                )}

                                <span className="mt-2 inline-block text-xs capitalize text-violet-400">
                                  {resource.type}
                                </span>

                                {resource.resourceUrl && (
                                  <a
                                    href={resource.resourceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-3 flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                                  >
                                    Open learning material
                                    <ArrowRight size={15} />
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
              );
            })}
          </div>

        </section>
      )}

      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-violet-400">
        <Sparkles size={16} />
        Progress, not perfection.
      </div>

    </div>
  );
}

export default RecoveryPath;
