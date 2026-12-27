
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

  const userName = user?.name || "Student";
  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-violet-400/10 bg-[#0c0c19] p-5 shadow-[8px_0_35px_rgba(0,0,0,0.25)] md:flex">

      {/* Brand */}
      <div className="mb-11 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/30 bg-gradient-to-br from-violet-500/30 to-purple-700/20 shadow-[0_0_22px_rgba(139,92,246,0.2)]">
          <Sparkles size={21} className="text-violet-300" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white">
          Lumora <span className="text-violet-400">AI</span>
        </h1>
      </div>

      {/* Navigation */}
      <div className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
        Learning Space
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.name;

          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`group relative flex w-full items-center gap-3 overflow-hidden rounded-xl px-3 py-3.5 text-left text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "border border-violet-400/20 bg-gradient-to-r from-violet-600/25 to-purple-600/10 text-violet-200 shadow-[0_0_22px_rgba(139,92,246,0.10)]"
                  : "border border-transparent text-slate-400 hover:border-white/5 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {isActive && (
                <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.9)]" />
              )}

              <Icon
                size={19}
                className={`shrink-0 transition-colors ${
                  isActive
                    ? "text-violet-300"
                    : "text-slate-500 group-hover:text-violet-300"
                }`}
              />

              <span className="truncate">{item.name}</span>

              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile */}
      <div className="mt-auto border-t border-white/[0.07] pt-5">

        <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-violet-400/40 bg-gradient-to-br from-violet-500 to-purple-800 text-sm font-bold text-white shadow-[0_0_18px_rgba(139,92,246,0.25)]">
            {initials || <UserCircle size={22} />}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-100">
              {userName}
            </p>

            <p className="mt-0.5 text-xs text-violet-300/70">
              Student
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-sm font-medium text-rose-400 transition-all hover:border-rose-400/10 hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut size={18} />
          Logout
        </button>

        <p className="mt-5 text-center text-[10px] tracking-wide text-slate-600">
          Lumora AI · Learning Intelligence
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
