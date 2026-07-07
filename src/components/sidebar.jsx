import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, FileText, Upload, Sparkles, ShieldCheck,
  Target, Wand2, Mail, Briefcase, TrendingUp, Map, MessageSquare,
  History, GitCompare, Bot, X
} from "lucide-react";

const links = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/builder", icon: FileText, label: "Resume Builder" },
  { to: "/upload", icon: Upload, label: "Upload & Parse" },
  { to: "/analyze", icon: Sparkles, label: "AI Analysis" },
  { to: "/ats", icon: ShieldCheck, label: "ATS Checker" },
  { to: "/job-match", icon: Target, label: "Job Match" },
  { to: "/improve", icon: Wand2, label: "Improve Resume" },
  { to: "/cover-letter", icon: Mail, label: "Cover Letter" },
  { to: "/career", icon: Briefcase, label: "Career Suggestions" },
  { to: "/skill-gap", icon: TrendingUp, label: "Skill Gap" },
  { to: "/roadmap", icon: Map, label: "Learning Roadmap" },
  { to: "/interview", icon: MessageSquare, label: "Interview Prep" },
  { to: "/compare", icon: GitCompare, label: "Compare Resumes" },
  { to: "/chat", icon: Bot, label: "AI Chat" },
  { to: "/history", icon: History, label: "History" },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="md:hidden fixed inset-0 bg-black/50 z-30"
        />
      )}
      <aside
        className={`fixed left-0 top-16 bottom-0 w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-700 overflow-y-auto z-40 transition-transform ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="md:hidden flex justify-end p-2">
          <button onClick={onClose} className="p-2">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="p-3 space-y-1">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}