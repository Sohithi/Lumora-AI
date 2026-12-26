
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import {
  BookOpen,
  Clock,
  PlayCircle,
  GraduationCap,
  PlusCircle,
  CheckCircle
} from "lucide-react";

const MyCourses = () => {
  const navigate = useNavigate();

  const [enrollments, setEnrollments] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCourses = async () => {
    try {
      setError("");

      const [enrollmentResponse, courseResponse] =
        await Promise.all([
          API.get("/enrollments/my"),
          API.get("/courses")
        ]);

      setEnrollments(
        enrollmentResponse.data.enrollments || []
      );

      setAvailableCourses(
        courseResponse.data.courses || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const enrolledCourseIds = new Set(
    enrollments
      .filter((item) => item.course?._id)
      .map((item) => item.course._id.toString())
  );

  const coursesToExplore = availableCourses.filter(
    (course) =>
      !enrolledCourseIds.has(course._id.toString())
  );

  const handleEnroll = async (courseId) => {
    try {
      setEnrollingId(courseId);
      setError("");
      setSuccess("");

      const response = await API.post("/enrollments", {
        courseId
      });

      setSuccess(
        response.data.message ||
        "Successfully enrolled in the course!"
      );

      await fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to enroll in this course."
      );
    } finally {
      setEnrollingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading your courses...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          My Courses
        </h1>

        <p className="mt-2 text-gray-500">
          Continue your learning journey with Lumora AI.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* Enrolled Courses */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Enrolled Courses
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Courses you have enrolled in.
          </p>
        </div>

        {enrollments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-gray-400" />

            <h3 className="text-lg font-semibold text-gray-800">
              No enrolled courses yet
            </h3>

            <p className="mt-2 text-gray-500">
              Explore available courses below and enroll to start learning.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {enrollments
              .filter((item) => item.course)
              .map((enrollment) => (
                <div
                  key={enrollment._id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-36 items-center justify-center bg-gradient-to-br from-violet-500 to-indigo-600">
                    <GraduationCap className="h-16 w-16 text-white/90" />
                  </div>

                  <div className="space-y-4 p-5">
                    <div>
                      <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                        {enrollment.course.category}
                      </span>

                      <h3 className="mt-3 text-lg font-bold text-gray-900">
                        {enrollment.course.title}
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        {enrollment.course.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span className="flex items-center gap-2">
                        <Clock size={16} />
                        {enrollment.course.difficulty}
                      </span>

                      <span className="capitalize">
                        {enrollment.status}
                      </span>
                    </div>

                    <div>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-gray-500">
                          Progress
                        </span>

                        <span className="font-semibold text-violet-700">
                          {enrollment.progress}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-violet-600 transition-all"
                          style={{
                            width: `${enrollment.progress}%`
                          }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        navigate(
                          `/courses/${enrollment.course._id}`
                        )
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 font-semibold text-white transition hover:bg-violet-700"
                    >
                      <PlayCircle size={18} />
                      Start Learning
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Available Courses */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Available Courses
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Discover new courses and enroll to access their learning materials.
          </p>
        </div>

        {coursesToExplore.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <BookOpen className="mx-auto mb-3 h-10 w-10 text-gray-400" />

            <p className="font-medium text-gray-700">
              No new courses available right now.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {coursesToExplore.map((course) => (
              <div
                key={course._id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-36 items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
                  <BookOpen className="h-16 w-16 text-white/90" />
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {course.category}
                    </span>

                    <h3 className="mt-3 text-lg font-bold text-gray-900">
                      {course.title}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {course.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="flex items-center gap-2">
                      <Clock size={16} />
                      {course.difficulty}
                    </span>

                    <span>
                      {course.instructor?.name || "Lumora Instructor"}
                    </span>
                  </div>

                  <button
                    onClick={() => handleEnroll(course._id)}
                    disabled={enrollingId === course._id}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <PlusCircle size={18} />

                    {enrollingId === course._id
                      ? "Enrolling..."
                      : "Enroll Now"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default MyCourses;
