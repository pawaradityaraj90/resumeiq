import { Link } from "react-router-dom";
import {
  FileText,
  Upload,
  Sparkles,
  ShieldCheck,
  Target,
  Wand2,
  Mail,
  Briefcase,
  TrendingUp,
  Map,
  MessageSquare,
  History,
  Bot,
  ArrowRight,
  Star,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { storage } from "../utils/storage";

const quickActions = [
  { to: "/builder", icon: FileText, label: "Resume Builder" },
  { to: "/upload", icon: Upload, label: "Upload Resume" },
  { to: "/analyze", icon: Sparkles, label: "AI Analysis" },
  { to: "/ats", icon: ShieldCheck, label: "ATS Checker" },
  { to: "/job-match", icon: Target, label: "Job Match" },
  { to: "/improve", icon: Wand2, label: "Improve Resume" },
  { to: "/cover-letter", icon: Mail, label: "Cover Letter" },
  { to: "/career", icon: Briefcase, label: "Career Suggestions" },
  { to: "/skill-gap", icon: TrendingUp, label: "Skill Gap" },
  { to: "/roadmap", icon: Map, label: "Learning Roadmap" },
  { to: "/interview", icon: MessageSquare, label: "Interview Prep" },
  { to: "/history", icon: History, label: "History" },
  { to: "/chat", icon: Bot, label: "AI Chat" },
];

function getLatest(list) {
  if (!list || list.length === 0) return null;
  return list[0];
}

function scoreFromATS(report) {
  if (!report) return 0;
  return Number(report.overallScore || report.score || 0);
}

export default function Dashboard() {
  const { user } = useAuth();

  const resumes = storage.get(user, "resumes");
  const analyses = storage.get(user, "analyses");
  const atsReports = storage.get(user, "ats");
  const coverLetters = storage.get(user, "coverLetters");
  const careers = storage.get(user, "careers");
  const roadmaps = storage.get(user, "roadmaps");

  const latestATS = getLatest(atsReports);
  const latestAnalysis = getLatest(analyses);
  const latestCareer = getLatest(careers);

  const totalResumes = resumes.length;
  const latestAtsScore = scoreFromATS(latestATS);
  const progress = Math.min(
    100,
    Math.round((analyses.length * 15) + (latestAtsScore * 0.5))
  );

  const stats = [
    { label: "Total Resumes", value: totalResumes, icon: FileText },
    { label: "Latest ATS Score", value: `${latestAtsScore || 0}%`, icon: ShieldCheck },
    { label: "Analyses Done", value: analyses.length, icon: Sparkles },
    { label: "Cover Letters", value: coverLetters.length, icon: Mail },
  ];

  const recentResumes = resumes.slice(0, 4);
  const recentJobs = latestCareer?.bestRoles || [];
  const recommendedRole = recentJobs[0]?.role || "No recommendation yet";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-sm text-white/80">Welcome back</p>
            <h1 className="text-3xl md:text-4xl font-bold mt-1">
              {user?.name || "User"}'s Career Dashboard
            </h1>
            <p className="text-white/80 mt-2 max-w-2xl">
              Manage resumes, track ATS scores, improve your profile, and prepare for your next job.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-xl p-4 min-w-[260px]">
            <p className="text-sm text-white/80">Resume Improvement Progress</p>
            <div className="mt-2 h-3 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-medium">{progress}% complete</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
                <h3 className="text-2xl font-bold mt-1">{value}</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid xl:grid-cols-3 gap-6">
        {/* Quick actions */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <Link
              to="/builder"
              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
            >
              Open Builder <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {quickActions.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-center gap-3 p-4 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md transition bg-gray-50/50 dark:bg-slate-800/50"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{label}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-6">
          <h2 className="text-xl font-bold mb-4">Career Snapshot</h2>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <Star className="w-4 h-4" />
                <p className="text-sm font-semibold">Best Role</p>
              </div>
              <p className="font-medium">{recommendedRole}</p>
            </div>

            <div className="p-4 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900">
              <div className="flex items-center gap-2 text-green-600 mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <p className="text-sm font-semibold">Latest ATS</p>
              </div>
              <p className="font-medium">{latestAtsScore || 0}% compatibility</p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900">
              <div className="flex items-center gap-2 text-amber-600 mb-1">
                <Clock className="w-4 h-4" />
                <p className="text-sm font-semibold">Roadmaps</p>
              </div>
              <p className="font-medium">{roadmaps.length} learning plan(s) saved</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent items */}
      <div className="grid xl:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-6">
          <h2 className="text-xl font-bold mb-4">Recent Resumes</h2>

          {recentResumes.length === 0 ? (
            <div className="text-gray-500 dark:text-gray-400 text-sm">
              No resumes yet. Start by creating your first resume.
            </div>
          ) : (
            <div className="space-y-3">
              {recentResumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-slate-700"
                >
                  <div>
                    <p className="font-semibold">
                      {resume.title || resume.data?.name || "Untitled Resume"}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Updated {resume.updatedAt ? new Date(resume.updatedAt).toLocaleDateString() : "recently"}
                    </p>
                  </div>
                  <Link
                    to="/builder"
                    className="text-blue-600 hover:underline text-sm font-medium"
                  >
                    Open
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 p-6">
          <h2 className="text-xl font-bold mb-4">Recent Insights</h2>

          <div className="space-y-4">
            {latestAnalysis ? (
              <div className="p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                <p className="font-semibold mb-1">Latest Resume Analysis</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                  {latestAnalysis.summary || "Analysis available."}
                </p>
              </div>
            ) : (
              <div className="text-sm text-gray-500 dark:text-gray-400">
                No analysis history yet.
              </div>
            )}

            {latestATS ? (
              <div className="p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                <p className="font-semibold mb-1">Latest ATS Report</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                  {latestATS.report || "ATS report generated."}
                </p>
              </div>
            ) : null}

            {latestCareer ? (
              <div className="p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                <p className="font-semibold mb-1">Career Suggestion</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                  {latestCareer.careerSuggestions?.[0] || "No career suggestion yet."}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}