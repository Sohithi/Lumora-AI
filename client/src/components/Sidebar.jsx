
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Brain,
  Network,
  TrendingUp,
  Sparkles,
  LogOut,
  UserCircle
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { name: "My Courses", icon: BookOpen, path: "/courses" },
  { name: "Assessments", icon: ClipboardCheck, path: "/assessments" },
  { name: "Knowledge Constellation", icon: Network, path: "/constellation" },
  { name: "AI Recovery Path", icon: Brain, path: "/recovery-path" },
  { name: "Learning DNA", icon: TrendingUp, path: "/learning-dna" }
];

function Sidebar({ user, onLogout, activeItem = "Overview" }) {
  const navigate = useNavigate();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-[#e9e3f5] bg-white p-5 shadow-[4px_0_20px_rgba(48,35,91,0.03)] md:flex">

      <h1 className="mb-10 flex items-center gap-2 text-2xl font-bold text-[#292342]">
        <Sparkles className="text-[#7656d6]" />
        Lumora <span className="text-[#7656d6]">AI</span>
      </h1>

      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#9690a8]">
        Learning Space
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                activeItem === item.name
                  ? "bg-[#7656d6] text-white shadow-md shadow-purple-200"
                  : "text-[#77738c] hover:bg-[#f1edfc] hover:text-[#6040bd]"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#e9e3f5] pt-5">

        <div className="mb-4 flex items-center gap-3">
          <UserCircle className="text-[#7656d6]" size={34} />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#292342]">
              {user?.name || "Student"}
            </p>

            <p className="text-xs text-[#9690a8]">Student</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#d94b62] transition hover:bg-[#fff0f2]"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>
    </aside>
  );
}

export default Sidebar;
