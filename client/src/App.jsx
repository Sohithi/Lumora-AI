
import { Navigate, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";

import StudentDashboard from "./pages/StudentDashboard";
import MyCourses from "./pages/MyCourses";
import CourseLearning from "./pages/CourseLearning";
import Assessments from "./pages/Assessments";
import KnowledgeConstellation from "./pages/KnowledgeConstellation";
import RecoveryPath from "./pages/RecoveryPath";
import LearningDNA from "./pages/LearningDNA";

import InstructorAssessments from "./pages/InstructorAssessments";
import InstructorMaterials from "./pages/InstructorMaterials";

import StudentLayout from "./layouts/StudentLayout";

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={user ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <Register />}
      />

      {user?.role === "student" && (
        <Route element={<StudentLayout />}>
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/courses" element={<MyCourses />} />
          <Route path="/courses/:courseId" element={<CourseLearning />} />
          <Route path="/assessments" element={<Assessments />} />
          <Route path="/constellation" element={<KnowledgeConstellation />} />
          <Route path="/recovery-path" element={<RecoveryPath />} />
          <Route path="/learning-dna" element={<LearningDNA />} />
        </Route>
      )}

      {user?.role === "instructor" && (
        <>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route
            path="/instructor/assessments"
            element={<InstructorAssessments />}
          />

          <Route
            path="/instructor/materials"
            element={<InstructorMaterials />}
          />
        </>
      )}

      {user?.role === "admin" && (
        <Route path="/dashboard" element={<AdminDashboard />} />
      )}

      <Route
        path="*"
        element={
          <Navigate
            to={user ? "/dashboard" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
