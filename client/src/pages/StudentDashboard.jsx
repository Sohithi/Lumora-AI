
import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardCheck,
  Brain,
  Network,
  TrendingUp,
  Sparkles,
  Clock,
  Target,
  Loader2,
  AlertCircle,
  CheckCircle2,
  BookMarked,
  ArrowUpRight,
  GraduationCap,
  Zap,
  Activity
} from "lucide-react";

import API from "../services/api";

function StudentDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/progress/dashboard");
        setDashboard(response.data);
      } catch (err) {
        console.error("Student dashboard error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load your learning progress."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#080914] text-white">
        <div className="text-center">
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 shadow-[0_0_35px_rgba(139,92,246,0.18)]">
            <Loader2 className="animate-spin text-violet-300" size={30} />
          </div>
          <p className="mt-5 text-sm font-medium text-slate-400">
            Preparing your learning space...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#080914] p-6 md:p-10">
        <div className="mx-auto flex max-w-xl items-center gap-4 rounded-2xl border border-rose-400/20 bg-[#171323] p-6 text-rose-300 shadow-xl">
          <AlertCircle className="shrink-0" size={25} />
          <div>
            <h3 className="font-bold text-rose-200">
              Unable to load dashboard
            </h3>
            <p className="mt-1 text-sm text-rose-300/70">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const statistics = dashboard?.statistics || {};
  const courses = dashboard?.courses || [];
  const topicPerformance = dashboard?.topicPerformance || [];
  const weakTopics = dashboard?.weakTopics || [];
  const recommendations = dashboard?.recommendations || [];
  const upcomingAssessments = dashboard?.upcomingAssessments || [];

  const statCards = [
    {
      title: "Enrolled Courses",
      value: statistics.enrolledCourses ?? 0,
      subtitle: "Your learning journey",
      icon: BookOpen,
      color: "violet",
      glow: "rgba(139,92,246,0.16)"
    },
    {
      title: "Completed Assessments",
      value: statistics.completedAssessments ?? 0,
      subtitle: "Tests successfully submitted",
      icon: ClipboardCheck,
      color: "cyan",
      glow: "rgba(34,211,238,0.13)"
    },
    {
      title: "Average Performance",
      value:
        statistics.averagePerformance == null
          ? "—"
          : `${statistics.averagePerformance}%`,
      subtitle: "Your overall test performance",
      icon: Target,
      color: "pink",
      glow: "rgba(244,114,182,0.13)"
    },
    {
      title: "Learning Streak",
      value: `${statistics.learningStreakDays ?? 0} Days`,
      subtitle: "Consecutive activity days",
      icon: TrendingUp,
      color: "emerald",
      glow: "rgba(52,211,153,0.12)"
    }
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080914] p-5 text-slate-100 md:p-8 lg:p-10">

      {/* Ambient Background */}
      <div className="pointer-events-none absolute -left-40 -top-32 h-[450px] w-[450px] rounded-full bg-violet-700/[0.12] blur-[140px]" />
      <div className="pointer-events-none absolute right-[-100px] top-[500px] h-[400px] w-[400px] rounded-full bg-cyan-500/[0.07] blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 left-[35%] h-[350px] w-[350px] rounded-full bg-fuchsia-600/[0.05] blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-[1600px]">

        {/* Welcome Hero */}
        <header className="group relative mb-8 overflow-hidden rounded-[30px] border border-violet-300/[0.16] bg-gradient-to-br from-[#211744] via-[#17162f] to-[#101827] p-7 shadow-[0_20px_65px_rgba(76,42,150,0.18)] md:p-10">

          <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-violet-500/[0.15] blur-[90px]" />
          <div className="pointer-events-none absolute bottom-[-100px] right-[25%] h-72 w-72 rounded-full bg-cyan-400/[0.09] blur-[90px]" />

          <div className="pointer-events-none absolute right-10 top-10 hidden h-64 w-64 items-center justify-center rounded-full border border-white/[0.06] md:flex">
            <div className="flex h-48 w-48 items-center justify-center rounded-full border border-violet-300/[0.10]">
              <div className="flex h-32 w-32 items-center justify-center rounded-full border border-violet-300/[0.15] bg-violet-400/[0.07] shadow-[0_0_60px_rgba(139,92,246,0.2)]">
                <GraduationCap size={65} className="text-violet-200/70" />
              </div>
            </div>
          </div>

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-violet-200">
              <Sparkles size={14} />
              YOUR LEARNING COMMAND CENTER
            </div>

            <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white md:text-4xl lg:text-[42px]">
              Welcome to your
              <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
                learning universe.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300/80 md:text-base">
              Every step forward makes you stronger. Explore your progress,
              discover your strengths and build your future one lesson at a time.
            </p>

            <div className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-slate-300 backdrop-blur-xl">
              <Zap size={15} className="text-amber-300" />
              Keep learning. Keep growing.
            </div>
          </div>
        </header>

        {/* Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </section>

        {/* Progress + Upcoming Activities */}
        <section className="mt-8 grid gap-6 xl:grid-cols-3">

          {/* Learning Progress */}
          <div className="relative overflow-hidden rounded-[26px] border border-white/[0.075] bg-gradient-to-br from-[#17172d] via-[#121326] to-[#10111e] p-6 shadow-[0_15px_45px_rgba(0,0,0,0.22)] xl:col-span-2">

            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-violet-500/[0.06] blur-[80px]" />

            <SectionHeading
              icon={TrendingUp}
              title="Learning Progress"
              subtitle="Your course completion overview"
              color="violet"
            />

            {courses.length === 0 ? (
              <EmptyState
                icon={Brain}
                title="Your learning journey starts here"
                description="Enroll in a course to start tracking your learning progress."
              />
            ) : (
              <div className="relative mt-8 space-y-8">
                {courses.map((course, index) => {
                  const progress = Math.min(
                    100,
                    Math.max(0, Number(course.progress) || 0)
                  );

                  return (
                    <div key={course.courseId}>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/10">
                            <BookOpen size={19} className="text-violet-300" />
                          </div>

                          <div>
                            <p className="font-semibold text-slate-100">
                              {course.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {course.completedLessons} of {course.totalLessons} lessons completed
                            </p>
                          </div>
                        </div>

                        <span className="rounded-xl border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-sm font-bold text-violet-300">
                          {course.progress}%
                        </span>
                      </div>

                      <div className="ml-13 h-2.5 overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 via-purple-400 to-cyan-400 shadow-[0_0_15px_rgba(139,92,246,0.4)] transition-all duration-700"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>
                          {course.enrollmentStatus === "completed"
                            ? "Course completed"
                            : "In progress"}
                        </span>
                        <span>Course {index + 1}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Activities */}
          <div className="relative overflow-hidden rounded-[26px] border border-white/[0.075] bg-gradient-to-br from-[#17172d] to-[#10111e] p-6 shadow-[0_15px_45px_rgba(0,0,0,0.22)]">

            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/[0.07] blur-[75px]" />

            <SectionHeading
              icon={Clock}
              title="Upcoming Activities"
              subtitle="Your next assessments"
              color="cyan"
            />

            {upcomingAssessments.length === 0 ? (
              <EmptyState
                icon={ClipboardCheck}
                title="All caught up!"
                description="Your available assessments will appear here."
              />
            ) : (
              <div className="relative mt-6 space-y-4">
                {upcomingAssessments.map((assessment) => (
                  <div
                    key={assessment._id}
                    className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:bg-cyan-400/[0.035]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10">
                        <ClipboardCheck size={17} className="text-cyan-300" />
                      </div>
                      <ArrowUpRight
                        size={17}
                        className="text-slate-600 transition group-hover:text-cyan-300"
                      />
                    </div>

                    <p className="mt-4 font-semibold text-slate-100">
                      {assessment.title}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {assessment.course?.title || "Course"}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-cyan-300">
                      <Clock size={14} />
                      {assessment.durationMinutes} minutes
                    </div>

                    {assessment.availableUntil && (
                      <p className="mt-3 border-t border-white/[0.06] pt-3 text-xs text-slate-500">
                        Available until:{" "}
                        {new Date(assessment.availableUntil).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Topic Performance */}
        <section className="relative mt-8 overflow-hidden rounded-[26px] border border-white/[0.075] bg-gradient-to-br from-[#17172d] to-[#10111e] p-6 shadow-[0_15px_45px_rgba(0,0,0,0.22)] md:p-7">

          <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-cyan-500/[0.06] blur-[90px]" />

          <SectionHeading
            icon={Target}
            title="Topic-wise Performance"
            subtitle="Understand your strengths and improvement areas"
            color="cyan"
          />

          {topicPerformance.length === 0 ? (
            <p className="py-14 text-center text-sm text-slate-500">
              Topic performance will appear after you complete assessments with topic-linked questions.
            </p>
          ) : (
            <div className="relative mt-8 grid gap-x-12 gap-y-7 md:grid-cols-2">
              {topicPerformance.map((topic) => {
                const percentage = Math.min(
                  100,
                  Math.max(0, Number(topic.percentage) || 0)
                );
                const isWeak = topic.percentage < 50;

                return (
                  <div key={topic.topicId}>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isWeak
                              ? "bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.6)]"
                              : "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]"
                          }`}
                        />
                        <span className="text-sm font-semibold text-slate-300">
                          {topic.topicName}
                        </span>
                      </div>

                      <span
                        className={`text-sm font-bold ${
                          isWeak ? "text-rose-400" : "text-emerald-400"
                        }`}
                      >
                        {topic.percentage}%
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isWeak
                            ? "bg-gradient-to-r from-rose-600 to-pink-400 shadow-[0_0_12px_rgba(244,63,94,0.25)]"
                            : "bg-gradient-to-r from-emerald-600 to-teal-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Personalized Recommendations */}
        <section className="relative mt-8 overflow-hidden rounded-[26px] border border-white/[0.075] bg-gradient-to-br from-[#19152d] via-[#151326] to-[#10111e] p-6 shadow-[0_15px_45px_rgba(0,0,0,0.22)] md:p-7">

          <div className="pointer-events-none absolute -left-24 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/[0.07] blur-[90px]" />

          <SectionHeading
            icon={Brain}
            title="Personalized Learning Recommendations"
            subtitle="Insights based on your actual performance"
            color="pink"
          />

          {weakTopics.length === 0 ? (
            <div className="relative mt-6 flex items-center gap-4 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.06] p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10">
                <CheckCircle2 className="text-emerald-400" size={23} />
              </div>
              <p className="text-sm leading-6 text-emerald-200/80">
                {topicPerformance.length === 0
                  ? "Complete topic-based assessments to receive personalized recommendations."
                  : "Great work! No weak topics identified below 50%."}
              </p>
            </div>
          ) : (
            <>
              <p className="relative mt-5 text-sm text-slate-400">
                These topics need more attention based on your assessment results.
              </p>

              <div className="relative mt-5 grid gap-4 md:grid-cols-2">
                {weakTopics.map((topic) => (
                  <div
                    key={topic.topicId}
                    className="group rounded-2xl border border-rose-400/15 bg-rose-500/[0.045] p-5 transition duration-300 hover:-translate-y-1 hover:border-rose-400/30"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-rose-400/10 p-2.5">
                        <Target size={19} className="text-rose-300" />
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                        Needs focus
                      </span>
                    </div>

                    <p className="mt-4 font-semibold text-slate-100">
                      {topic.topicName}
                    </p>
                    <p className="mt-2 text-sm font-medium text-rose-400">
                      Current performance: {topic.percentage}%
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {recommendations.length > 0 && (
            <div className="relative mt-8">
              <h4 className="mb-5 flex items-center gap-2.5 font-bold text-slate-200">
                <BookMarked size={19} className="text-violet-300" />
                Recommended Learning Materials
              </h4>

              <div className="grid gap-4 md:grid-cols-2">
                {recommendations.map((material) => (
                  <div
                    key={material._id}
                    className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/25 hover:bg-violet-400/[0.035]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
                        <BookMarked size={18} className="text-violet-300" />
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-slate-100">
                          {material.title}
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                          {material.topic?.title || "Topic"} · {material.course?.title || "Course"}
                        </p>
                      </div>
                    </div>

                    <span className="mt-4 inline-flex rounded-lg border border-violet-400/15 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold capitalize text-violet-300">
                      {material.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* AI Learning Intelligence */}
        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <SectionHeading
              icon={Sparkles}
              title="Your AI Learning Intelligence"
              subtitle="Smarter insights for a better learning journey"
              color="violet"
            />

            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5 text-[10px] font-bold tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              AI POWERED
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <FeatureCard
              icon={Network}
              title="Knowledge Constellation"
              description="Discover your topic-wise mastery through an interactive learning map."
              accent="violet"
            />

            <FeatureCard
              icon={Brain}
              title="AI Recovery Path"
              description="Identify weak topics and receive personalized improvement plans."
              accent="pink"
            />

            <FeatureCard
              icon={Activity}
              title="Learning DNA"
              description="Understand your learning patterns, strengths and improvement areas."
              accent="cyan"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

/* Statistics Card */
function StatCard({ title, value, subtitle, icon: Icon, color, glow }) {
  const colors = {
    violet: "text-violet-300 bg-violet-500/10 border-violet-400/20",
    cyan: "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
    pink: "text-pink-300 bg-pink-500/10 border-pink-400/20",
    emerald: "text-emerald-300 bg-emerald-500/10 border-emerald-400/20"
  };

  return (
    <div className="group relative overflow-hidden rounded-[24px] border border-white/[0.075] bg-gradient-to-br from-[#19192f] to-[#111221] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 hover:border-white/[0.14]">
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-[55px] transition duration-300 group-hover:scale-125"
        style={{ background: glow }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${colors[color]}`}>
          <Icon size={22} />
        </div>

        <ArrowUpRight
          size={18}
          className="text-slate-600 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-slate-300"
        />
      </div>

      <div className="relative mt-6">
        <p className="text-3xl font-extrabold tracking-tight text-white">
          {value}
        </p>
        <h3 className="mt-2 text-sm font-semibold text-slate-300">
          {title}
        </h3>
        <p className="mt-1.5 text-xs text-slate-500">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

/* Section Heading */
function SectionHeading({ icon: Icon, title, subtitle, color = "violet" }) {
  const colors = {
    violet: "text-violet-300 border-violet-400/20 bg-violet-500/10",
    cyan: "text-cyan-300 border-cyan-400/20 bg-cyan-400/10",
    pink: "text-pink-300 border-pink-400/20 bg-pink-500/10",
    emerald: "text-emerald-300 border-emerald-400/20 bg-emerald-500/10"
  };

  return (
    <div className="relative flex items-center gap-3">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${colors[color]}`}>
        <Icon size={21} />
      </div>

      <div>
        <h3 className="font-bold tracking-tight text-white md:text-base">
          {title}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

/* Empty State */
function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/[0.08] shadow-[0_0_35px_rgba(139,92,246,0.08)]">
        <Icon size={30} className="text-violet-300" />
      </div>
      <p className="mt-5 font-semibold text-slate-200">{title}</p>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

/* AI Feature Card */
function FeatureCard({ icon: Icon, title, description, accent }) {
  const accents = {
    violet: {
      icon: "text-violet-300",
      box: "border-violet-400/20 bg-violet-500/10",
      glow: "bg-violet-500/[0.08]",
      hover: "hover:border-violet-400/30"
    },
    pink: {
      icon: "text-pink-300",
      box: "border-pink-400/20 bg-pink-500/10",
      glow: "bg-pink-500/[0.08]",
      hover: "hover:border-pink-400/30"
    },
    cyan: {
      icon: "text-cyan-300",
      box: "border-cyan-400/20 bg-cyan-400/10",
      glow: "bg-cyan-500/[0.08]",
      hover: "hover:border-cyan-400/30"
    }
  };

  const style = accents[accent] || accents.violet;

  return (
    <div className={`group relative overflow-hidden rounded-[24px] border border-white/[0.075] bg-gradient-to-br from-[#19192f] to-[#111221] p-6 shadow-[0_12px_35px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 ${style.hover}`}>
      <div className={`pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-[55px] ${style.glow}`} />

      <div className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border ${style.box}`}>
        <Icon size={23} className={style.icon} />
      </div>

      <h4 className="relative mt-6 font-bold text-white">
        {title}
      </h4>

      <p className="relative mt-2 text-sm leading-6 text-slate-400">
        {description}
      </p>

      <div className="relative mt-5 flex items-center gap-2 text-xs font-semibold text-slate-500 transition group-hover:text-slate-300">
        <Sparkles size={13} className={style.icon} />
        Learning intelligence
      </div>
    </div>
  );
}

export default StudentDashboard;
