import { useState } from "react";
import {
  History as HistoryIcon,
  Trash2,
  Sparkles,
  ShieldCheck,
  Mail,
  Briefcase,
  TrendingUp,
  Map,
  MessageSquare,
  Target,
  GitCompare,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const categories = [
  { key: "analyses", label: "AI Analyses", icon: Sparkles, color: "blue" },
  { key: "ats", label: "ATS Reports", icon: ShieldCheck, color: "green" },
  { key: "coverLetters", label: "Cover Letters", icon: Mail, color: "purple" },
  { key: "careers", label: "Career Suggestions", icon: Briefcase, color: "amber" },
  { key: "skillGaps", label: "Skill Gaps", icon: TrendingUp, color: "pink" },
  { key: "roadmaps", label: "Roadmaps", icon: Map, color: "indigo" },
  { key: "interviews", label: "Interview Prep", icon: MessageSquare, color: "red" },
  { key: "jobMatches", label: "Job Matches", icon: Target, color: "teal" },
  { key: "comparisons", label: "Comparisons", icon: GitCompare, color: "orange" },
];

export default function History() {
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState("analyses");
  const [selectedItem, setSelectedItem] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const items = storage.get(user, activeCategory);

  const deleteItem = (id) => {
    if (!confirm("Delete this item?")) return;
    storage.remove(user, activeCategory, id);
    setRefresh(refresh + 1);
    setSelectedItem(null);
    toast.success("Deleted!");
  };

  const clearCategory = () => {
    if (!confirm(`Delete all ${activeCategory} history?`)) return;
    storage.set(user, activeCategory, []);
    setRefresh(refresh + 1);
    setSelectedItem(null);
    toast.success("Cleared!");
  };

  const getPreview = (item) => {
    if (item.summary) return item.summary;
    if (item.report) return item.report.substring(0, 200);
    if (item.content) return item.content.substring(0, 200);
    if (item.comparison) return item.comparison.substring(0, 200);
    if (item.targetRole) return `Target: ${item.targetRole}`;
    if (item.company) return `${item.role} at ${item.company}`;
    if (item.bestRoles?.[0]) return `Top role: ${item.bestRoles[0].role}`;
    return "Saved item";
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Analysis History"
        subtitle="View all your past AI analyses and reports"
        icon={HistoryIcon}
      />

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => {
          const count = storage.get(user, cat.key).length;
          const isActive = activeCategory === cat.key;
          return (
            <button
              key={cat.key}
              onClick={() => {
                setActiveCategory(cat.key);
                setSelectedItem(null);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                  : "bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
            >
              <cat.icon className="w-4 h-4" />
              {cat.label}
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  isActive ? "bg-white/20" : "bg-gray-100 dark:bg-slate-800"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">
              {categories.find((c) => c.key === activeCategory)?.label} ({items.length})
            </h3>
            {items.length > 0 && (
              <Button variant="danger" onClick={clearCategory}>
                <Trash2 className="w-4 h-4 inline mr-1" /> Clear All
              </Button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <HistoryIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No history yet for this category</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-lg border cursor-pointer transition ${
                    selectedItem?.id === item.id
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                      : "border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                  }`}
                  onClick={() => setSelectedItem(item)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-2">{getPreview(item)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(item.createdAt || item.id).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(item);
                        }}
                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteItem(item.id);
                        }}
                        className="p-1.5 hover:bg-red-100 dark:hover:bg-red-950 rounded text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-bold mb-4">Details</h3>
          {selectedItem ? (
            <div className="max-h-[600px] overflow-y-auto pr-2">
              <p className="text-xs text-gray-500 mb-3">
                {new Date(selectedItem.createdAt || selectedItem.id).toLocaleString()}
              </p>
              <pre className="text-xs bg-gray-50 dark:bg-slate-800 p-4 rounded-lg whitespace-pre-wrap overflow-x-auto">
                {JSON.stringify(selectedItem, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Eye className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Select an item to view details</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}