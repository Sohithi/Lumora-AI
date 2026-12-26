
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
  BookMarked
} from "lucide-react";

import API from "../services/api";
import StatCard from "../components/StatCard";
import FeatureCard from "../components/FeatureCard";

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
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f7f6fc] text-[#292342]">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-[#7656d6]"
            size={38}
          />
          <p className="mt-4 text-[#77738c]">
            Loading your learning progress...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f7f6fc] p-6 md:p-10">
        <div className="mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <AlertCircle className="shrink-0" />
          <div>
            <h3 className="font-semibold">
              Unable to load dashboard
            </h3>
            <p className="mt-1 text-sm">{error}</p>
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

  return (
    <div className="min-h-screen bg-[#f7f6fc] p-5 text-[#292342] md:p-8 lg:p-10">

      {/* Welcome Header */}
      <header className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#7656d6] to-[#a28be9] p-7 text-white shadow-[0_10px_30px_rgba(118,86,214,0.18)] md:p-9">
        <div className="relative z-10">
          <p className="text-sm font-semibold tracking-[0.16em] text-white/80">
            STUDENT OVERVIEW
          </p>

          <h2 className="mt-3 text-2xl font-bold md:text-3xl">
            Welcome to your learning space!
          </h2>

          <p className="mt-2 text-sm text-white/80 md:text-base">
            Every step forward makes you stronger.
          </p>
        </div>

        <Sparkles
          className="absolute right-8 top-8 text-white/30"
          size={90}
        />
        <div className="absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/10" />
      </header>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Enrolled Courses"
          value={statistics.enrolledCourses ?? 0}
          subtitle="Your active and completed courses"
          icon={BookOpen}
        />

        <StatCard
          title="Completed Assessments"
          value={statistics.completedAssessments ?? 0}
          subtitle="Your submitted tests"
          icon={ClipboardCheck}
        />

        <StatCard
          title="Average Performance"
          value={
            statistics.averagePerformance == null
              ? "—"
              : `${statistics.averagePerformance}%`
          }
          subtitle="Based on completed assessments"
          icon={Target}
        />

        <StatCard
          title="Learning Streak"
          value={`${statistics.learningStreakDays ?? 0} Days`}
          subtitle="Consecutive assessment activity days"
          icon={TrendingUp}
        />
      </section>

      {/* Learning Progress and Upcoming Activities */}
      <section className="mt-8 grid gap-6 xl:grid-cols-3">

        <div className="rounded-2xl border border-[#e9e3f5] bg-white p-6 shadow-[0_5px_20px_rgba(48,35,91,0.04)] xl:col-span-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="text-[#7656d6]" />
            <h3 className="text-lg font-bold text-[#292342]">
              Learning Progress
            </h3>
          </div>

          {courses.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <Brain size={40} className="text-[#987ce8]" />
              <p className="mt-4 font-semibold text-[#292342]">
                Your learning journey starts here
              </p>
              <p className="mt-2 max-w-md text-sm text-[#77738c]">
                Enroll in a course to start tracking your learning progress.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-7">
              {courses.map((course) => (
                <div key={course.courseId}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#292342]">
                        {course.title}
                      </p>
                      <p className="mt-1 text-xs text-[#77738c]">
                        {course.completedLessons} of {course.totalLessons} lessons completed
                      </p>
                    </div>

                    <span className="text-sm font-bold text-[#7656d6]">
                      {course.progress}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-[#eeeaf6]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7656d6] to-[#a28be9] transition-all"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-[#77738c]">
                    {course.enrollmentStatus === "completed"
                      ? "Course completed"
                      : "In progress"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Activities */}
        <div className="rounded-2xl border border-[#e9e3f5] bg-white p-6 shadow-[0_5px_20px_rgba(48,35,91,0.04)]">
          <div className="flex items-center gap-2">
            <Clock className="text-[#7656d6]" />
            <h3 className="text-lg font-bold text-[#292342]">
              Upcoming Activities
            </h3>
          </div>

          {upcomingAssessments.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <ClipboardCheck size={36} className="text-[#b5afc8]" />
              <p className="mt-4 text-sm font-medium text-[#514c65]">
                No upcoming activities
              </p>
              <p className="mt-2 text-xs text-[#77738c]">
                Your available assessments will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {upcomingAssessments.map((assessment) => (
                <div
                  key={assessment._id}
                  className="rounded-xl border border-[#ebe6f5] bg-[#faf9ff] p-4"
                >
                  <p className="font-semibold text-[#292342]">
                    {assessment.title}
                  </p>

                  <p className="mt-1 text-xs text-[#77738c]">
                    {assessment.course?.title || "Course"}
                  </p>

                  <p className="mt-2 text-xs font-semibold text-[#7656d6]">
                    {assessment.durationMinutes} minutes
                  </p>

                  {assessment.availableUntil && (
                    <p className="mt-1 text-xs text-[#77738c]">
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

      {/* Topic-wise Performance */}
      <section className="mt-8 rounded-2xl border border-[#e9e3f5] bg-white p-6 shadow-[0_5px_20px_rgba(48,35,91,0.04)]">
        <div className="flex items-center gap-2">
          <Target className="text-[#7656d6]" />
          <h3 className="text-lg font-bold text-[#292342]">
            Topic-wise Performance
          </h3>
        </div>

        {topicPerformance.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#77738c]">
            Topic performance will appear after you complete assessments with topic-linked questions.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            {topicPerformance.map((topic) => (
              <div key={topic.topicId}>
                <div className="mb-2 flex justify-between gap-3">
                  <span className="text-sm font-semibold text-[#514c65]">
                    {topic.topicName}
                  </span>

                  <span
                    className={`text-sm font-bold ${
                      topic.percentage < 50
                        ? "text-red-500"
                        : "text-emerald-600"
                    }`}
                  >
                    {topic.percentage}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-[#eeeaf6]">
                  <div
                    className={`h-full rounded-full ${
                      topic.percentage < 50
                        ? "bg-red-400"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${topic.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Personalized Recommendations */}
      <section className="mt-8 rounded-2xl border border-[#e9e3f5] bg-white p-6 shadow-[0_5px_20px_rgba(48,35,91,0.04)]">
        <div className="flex items-center gap-2">
          <Brain className="text-[#7656d6]" />
          <h3 className="text-lg font-bold text-[#292342]">
            Personalized Learning Recommendations
          </h3>
        </div>

        {weakTopics.length === 0 ? (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#dcefe5] bg-[#f0faf4] p-4">
            <CheckCircle2 className="shrink-0 text-emerald-600" />
            <p className="text-sm text-[#557363]">
              {topicPerformance.length === 0
                ? "Complete topic-based assessments to receive personalized recommendations."
                : "Great work! No weak topics identified below 50%."}
            </p>
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm text-[#77738c]">
              These topics need more attention based on your assessment results.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {weakTopics.map((topic) => (
                <div
                  key={topic.topicId}
                  className="rounded-xl border border-red-100 bg-red-50 p-4"
                >
                  <p className="font-semibold text-[#292342]">
                    {topic.topicName}
                  </p>
                  <p className="mt-1 text-sm font-medium text-red-600">
                    Current performance: {topic.percentage}%
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        {recommendations.length > 0 && (
          <div className="mt-6">
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-[#292342]">
              <BookMarked size={18} className="text-[#7656d6]" />
              Recommended Learning Materials
            </h4>

            <div className="grid gap-3 md:grid-cols-2">
              {recommendations.map((material) => (
                <div
                  key={material._id}
                  className="rounded-xl border border-[#ebe6f5] bg-[#faf9ff] p-4"
                >
                  <p className="font-semibold text-[#292342]">
                    {material.title}
                  </p>

                  <p className="mt-1 text-xs text-[#77738c]">
                    {material.topic?.title || "Topic"} · {material.course?.title || "Course"}
                  </p>

                  <p className="mt-2 text-xs font-semibold capitalize text-[#7656d6]">
                    {material.type}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* AI Features */}
      <section className="mt-8">
        <div className="mb-5 flex items-center gap-2">
          <Sparkles className="text-[#7656d6]" />
          <h3 className="text-xl font-bold text-[#292342]">
            Your AI Learning Intelligence
          </h3>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <FeatureCard
            icon={Network}
            title="Knowledge Constellation"
            description="Discover your topic-wise mastery through an interactive learning map."
          />

          <FeatureCard
            icon={Brain}
            title="AI Recovery Path"
            description="Identify weak topics and receive personalized improvement plans."
          />

          <FeatureCard
            icon={TrendingUp}
            title="Learning DNA"
            description="Understand your learning patterns, strengths and improvement areas."
          />
        </div>
      </section>

    </div>
  );
}

export default StudentDashboard;
