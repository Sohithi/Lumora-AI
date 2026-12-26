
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
  RefreshCw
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
    ? [...topics].sort(
        (a, b) => b.percentage - a.percentage
      )[0]
    : null;

  const weakTopics = topics.filter(
    (topic) => topic.percentage < 50
  );

  const averagePerformance =
    statistics.averagePerformance;

  const streak = statistics.learningStreakDays ?? 0;

  const getPerformanceLabel = (percentage) => {
    if (percentage >= 80) return "Strong performance";
    if (percentage >= 50) return "Developing";
    return "Needs improvement";
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white md:p-10">

      <header className="mb-10">
        <p className="text-sm text-violet-400">
          YOUR LEARNING IDENTITY
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Learning DNA
        </h1>

        <p className="mt-2 text-slate-400">
          Discover how you learn, grow and perform.
        </p>
      </header>

      <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-slate-900 p-8">

        <div className="flex flex-col items-center text-center">

          <div className="rounded-2xl bg-violet-500/20 p-5">
            <Dna size={48} className="text-violet-400" />
          </div>

          <h2 className="mt-5 text-2xl font-bold">
            Your Unique Learning Identity
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
            Your learning profile is built from your actual assessment
            performance, topic mastery and recorded learning activity.
          </p>

        </div>

      </section>

      {loading ? (
        <div className="mt-10 flex min-h-48 items-center justify-center text-slate-400">
          <RefreshCw size={20} className="mr-2 animate-spin" />
          Analyzing your learning profile...
        </div>
      ) : error ? (
        <div className="mt-8 rounded-xl border border-red-500/20 bg-slate-900 p-6 text-center">
          <p className="text-red-400">{error}</p>

          <button
            onClick={fetchLearningDNA}
            className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm hover:bg-violet-500"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <section className="mt-8">

            <h2 className="mb-5 text-xl font-semibold">
              Your Learning Profile
            </h2>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

              <ProfileCard
                icon={Brain}
                title="Learning Strength"
                value={
                  strongestTopic
                    ? strongestTopic.topicName
                    : "Awaiting data"
                }
                description={
                  strongestTopic
                    ? `${strongestTopic.percentage}% topic performance`
                    : "Complete topic-linked assessments."
                }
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
              />

              <ProfileCard
                icon={Clock}
                title="Learning Consistency"
                value={`${streak} ${streak === 1 ? "Day" : "Days"}`}
                description="Consecutive days with assessment submissions."
              />

              <ProfileCard
                icon={TrendingUp}
                title="Growth Pattern"
                value="Building profile"
                description="More chronological assessment data is needed."
              />

            </div>

          </section>

          <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-7">

            <div className="flex items-center gap-3">
              <Activity className="text-violet-400" size={25} />

              <h2 className="text-lg font-semibold">
                AI Learning DNA Report
              </h2>
            </div>

            {topics.length === 0 ? (
              <div className="flex min-h-52 flex-col items-center justify-center text-center">
                <Sparkles size={36} className="text-violet-400" />

                <h3 className="mt-4 font-semibold">
                  More learning data needed
                </h3>

                <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                  Complete assessments containing topic-linked questions
                  to discover your learning strengths and improvement areas.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-6">

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
                  <div className="flex items-center gap-2">
                    <Trophy className="text-emerald-400" size={20} />

                    <h3 className="font-semibold">
                      Your strongest topic
                    </h3>
                  </div>

                  <p className="mt-3 text-lg font-bold">
                    {strongestTopic.topicName}
                  </p>

                  <p className="mt-1 text-sm text-emerald-400">
                    {strongestTopic.percentage}% — {getPerformanceLabel(strongestTopic.percentage)}
                  </p>
                </div>

                <div>
                  <h3 className="mb-4 font-semibold">
                    Your topic performance
                  </h3>

                  <div className="space-y-4">
                    {topics.map((topic) => (
                      <div key={topic.topicId}>

                        <div className="mb-2 flex justify-between gap-3 text-sm">
                          <span>{topic.topicName}</span>

                          <span className="font-semibold text-violet-400">
                            {topic.percentage}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              topic.percentage >= 80
                                ? "bg-emerald-500"
                                : topic.percentage >= 50
                                  ? "bg-blue-500"
                                  : "bg-violet-500"
                            }`}
                            style={{
                              width: `${Math.min(100, Math.max(0, topic.percentage))}%`
                            }}
                          />
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="text-red-400" size={20} />

                    <h3 className="font-semibold">
                      Improvement opportunities
                    </h3>
                  </div>

                  {weakTopics.length > 0 ? (
                    <div className="mt-3 space-y-2">
                      {weakTopics.map((topic) => (
                        <p
                          key={topic.topicId}
                          className="text-sm text-slate-300"
                        >
                          {topic.topicName}: {topic.percentage}% — needs more practice.
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-400">
                      No topics currently fall below 50%.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950 p-5">
                  <h3 className="font-semibold">
                    Growth insight
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Your current profile summarizes available assessment
                    performance. A reliable improvement trend requires
                    chronological topic-wise results over multiple assessment
                    periods.
                  </p>
                </div>

              </div>
            )}

          </section>
        </>
      )}

    </div>
  );
}

function ProfileCard({ icon: Icon, title, value, description }) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/10 bg-slate-900 p-5">

      <Icon size={24} className="text-violet-400" />

      <p className="mt-4 text-sm text-slate-400">
        {title}
      </p>

      <h3 className="mt-2 break-words text-xl font-bold">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>

    </div>
  );
}

export default LearningDNA;
