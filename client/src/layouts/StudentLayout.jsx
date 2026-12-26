
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

const routeNames = {
  "/dashboard": "Overview",
  "/courses": "My Courses",
  "/assessments": "Assessments",
  "/constellation": "Knowledge Constellation",
  "/recovery-path": "AI Recovery Path",
  "/learning-dna": "Learning DNA"
};

function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#f7f6fc] text-[#25213b]">
      <Sidebar
        user={user}
        onLogout={handleLogout}
        activeItem={routeNames[location.pathname]}
      />

      <main className="min-w-0 flex-1 bg-[#f7f6fc]">
        <Outlet />
      </main>
    </div>
  );
}

export default StudentLayout;
