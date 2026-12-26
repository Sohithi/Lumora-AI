
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BookOpen,
  ChevronRight,
  FileText,
  CheckCircle,
  Circle,
  Loader2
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
        err.response?.data?.message ||
        "Unable to load course data."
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
      const response = await API.get(
        `/materials/topic/${topic._id}`
      );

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

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading course...
      </div>
    );
  }

  if (error && topics.length === 0) {
    return (
      <div className="p-8 text-red-500">{error}</div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Course Learning
        </h1>

        <p className="mt-2 text-gray-500">
          Explore topics and learn at your own pace.
        </p>
      </div>

      <div className="rounded-2xl border bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">
            Your Learning Progress
          </h2>

          <span className="font-bold text-violet-700">
            {progress}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-violet-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5">
          <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
            <BookOpen className="text-violet-600" />
            Course Topics
          </h2>

          {topics.length === 0 ? (
            <p className="text-gray-500">
              No topics available.
            </p>
          ) : (
            <div className="space-y-3">
              {topics.map((topic) => (
                <button
                  key={topic._id}
                  onClick={() => handleTopicClick(topic)}
                  className={`flex w-full items-center justify-between rounded-xl p-4 text-left transition ${
                    selectedTopic?._id === topic._id
                      ? "bg-violet-100 text-violet-700"
                      : "bg-gray-50 hover:bg-gray-100"
                  }`}
                >
                  <div>
                    <p className="font-semibold">
                      {topic.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {topic.estimatedDuration} minutes
                    </p>
                  </div>

                  <ChevronRight size={18} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-white p-6 lg:col-span-2">
          {!selectedTopic ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <BookOpen className="mb-4 h-14 w-14 text-violet-300" />

              <h2 className="text-xl font-bold text-gray-800">
                Start Learning
              </h2>

              <p className="mt-2 text-gray-500">
                Select a topic to view its lessons.
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedTopic.title}
              </h2>

              <p className="mt-2 text-gray-500">
                {selectedTopic.description}
              </p>

              <div className="mt-6 space-y-5">
                {lessonLoading ? (
                  <p className="text-gray-500">
                    Loading lessons...
                  </p>
                ) : (
                  materials.map((material) => {
                    const isCompleted =
                      completedMaterials.includes(material._id);

                    return (
                      <div
                        key={material._id}
                        className="rounded-xl border border-gray-200 p-5"
                      >
                        <h3 className="flex items-center gap-2 text-lg font-bold">
                          <FileText className="text-violet-600" />
                          {material.title}
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                          {material.description}
                        </p>

                        {material.type === "text" && (
                          <pre className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-gray-50 p-4 font-sans text-sm leading-7 text-gray-700">
                            {material.content}
                          </pre>
                        )}

                        {material.type !== "text" &&
                          material.resourceUrl && (
                            <a
                              href={material.resourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 inline-block text-violet-600 underline"
                            >
                              Open Learning Resource
                            </a>
                          )}

                        <button
                          onClick={() =>
                            handleCompleteLesson(material._id)
                          }
                          disabled={isCompleted || completingId === material._id}
                          className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition ${
                            isCompleted
                              ? "cursor-not-allowed bg-green-600"
                              : "bg-violet-600 hover:bg-violet-700 disabled:opacity-60"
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
                              Completed
                            </>
                          ) : (
                            <>
                              <Circle size={18} />
                              Mark as Completed
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                )}

                {!lessonLoading && materials.length === 0 && (
                  <p className="text-gray-500">
                    No lessons available for this topic yet.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseLearning;
