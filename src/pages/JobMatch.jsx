import { useState } from "react";
import { Target, CheckCircle2, XCircle, Plus, Wand2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { matchJobDescription, optimizeForJob } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function JobMatch() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [optimized, setOptimized] = useState("");
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);

  const runMatch = async () => {
    if (!resumeText.trim() || !jobDesc.trim()) {
      toast.error("Please add both resume and job description");
      return;
    }
    setLoading(true);
    setResult(null);
    setOptimized("");

    try {
      const data = await matchJobDescription(resumeText, jobDesc);
      if (!data) throw new Error("Invalid response");
      setResult(data);
      storage.add(user, "jobMatches", { ...data, jobDesc: jobDesc.substring(0, 300) });
      toast.success("Match analysis complete!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const runOptimize = async () => {
    setOptimizing(true);
    try {
      const text = await optimizeForJob(resumeText, jobDesc);
      setOptimized(text);
      toast.success("Resume optimized!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setOptimizing(false);
    }
  };

  const getColor = (score) => {
    if (score >= 75) return "text-green-600";
    if (score >= 50) return "text-amber-600";
    return "text-red-600";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="Job Description Match" subtitle="Compare your resume against any job posting" icon={Target} />

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <Card>
          <h3 className="font-semibold mb-3">Your Resume</h3>
          <ResumeSelector onChange={(r, text) => setResumeText(text)} />
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={8}
            placeholder="Or paste resume here..."
            className="w-full mt-3 p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
          />
        </Card>

        <Card>
          <h3 className="font-semibold mb-3">Job Description</h3>
          <textarea
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            rows={12}
            placeholder="Paste the full job description here..."
            className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
          />
        </Card>
      </div>

      <div className="flex justify-center gap-3 mb-6">
        <Button onClick={runMatch} disabled={loading}>
          <Target className="w-4 h-4 inline mr-2" /> Analyze Match
        </Button>
        {result && (
          <Button onClick={runOptimize} disabled={optimizing} variant="secondary">
            <Wand2 className="w-4 h-4 inline mr-2" />
            {optimizing ? "Optimizing..." : "One-Click Optimize Resume"}
          </Button>
        )}
      </div>

      {loading && <Loader text="Analyzing match..." />}

      {result && (
        <div className="space-y-4">
          <Card className="text-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Match Percentage</p>
            <div className={`text-7xl font-bold ${getColor(result.matchPercentage)}`}>
              {result.matchPercentage}%
            </div>
            <div className="mt-4 max-w-md mx-auto h-3 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                style={{ width: `${result.matchPercentage}%` }}
              />
            </div>
          </Card>

          <div className="grid md:grid-cols-3 gap-4">
            <KeywordCard
              icon={CheckCircle2}
              color="green"
              title="Matching Keywords"
              items={result.matchingKeywords}
            />
            <KeywordCard
              icon={XCircle}
              color="red"
              title="Missing Keywords"
              items={result.missingKeywords}
            />
            <KeywordCard
              icon={Plus}
              color="blue"
              title="Suggested to Add"
              items={result.suggestedKeywords}
            />
          </div>

          {result.extractedKeywords && (
            <Card>
              <h3 className="font-bold mb-3">All Extracted Keywords from Job</h3>
              <div className="flex flex-wrap gap-2">
                {result.extractedKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 bg-gray-100 dark:bg-slate-800 rounded-lg text-sm"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {optimized && (
            <Card>
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-purple-600" />
                Optimized Resume
              </h3>
              <textarea
                value={optimized}
                readOnly
                rows={15}
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm font-mono"
              />
              <Button
                onClick={() => {
                  navigator.clipboard.writeText(optimized);
                  toast.success("Copied!");
                }}
                variant="secondary"
                className="mt-3"
              >
                Copy to Clipboard
              </Button>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function KeywordCard({ icon: Icon, color, title, items }) {
  if (!items || items.length === 0) return null;
  const colors = {
    green: "text-green-600 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900",
    red: "text-red-600 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900",
    blue: "text-blue-600 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900",
  };
  const iconColor = colors[color].split(" ")[0];

  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        <h3 className="font-bold">{title}</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((kw, i) => (
          <span key={i} className={`px-3 py-1 rounded-lg text-sm border ${colors[color]}`}>
            {kw}
          </span>
        ))}
      </div>
    </Card>
  );
}