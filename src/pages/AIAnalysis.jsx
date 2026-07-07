import { useState } from "react";
import { Sparkles, FileText, TrendingUp, AlertCircle, CheckCircle2, Lightbulb } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { analyzeResume } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function AIAnalysis() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    if (!resumeText.trim()) {
      toast.error("Please add resume content");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const data = await analyzeResume(resumeText);
      if (!data) throw new Error("AI returned invalid data");
      setResult(data);
      storage.add(user, "analyses", {
        ...data,
        resumeText: resumeText.substring(0, 500),
      });
      toast.success("Analysis complete!");
    } catch (err) {
      toast.error("Analysis failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="AI Resume Analysis"
        subtitle="Get insights on strengths, weaknesses, and quality"
        icon={Sparkles}
      />

      <Card className="mb-6">
        <h3 className="font-semibold mb-3">Choose Resume Source</h3>
        <ResumeSelector onChange={(r, text) => setResumeText(text)} />
        <p className="text-center text-sm text-gray-500 my-3">
          — or paste resume content below —
        </p>
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={8}
          placeholder="Paste your resume content here..."
          className="w-full p-4 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
        />
        <div className="mt-4 flex justify-end">
          <Button onClick={runAnalysis} disabled={loading}>
            <Sparkles className="w-4 h-4 inline mr-2" /> Analyze Resume
          </Button>
        </div>
      </Card>

      {loading && <Loader text="AI is analyzing your resume..." />}

      {result && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-lg">Professional Summary</h3>
            </div>
            <p className="text-gray-700 dark:text-gray-300">{result.summary}</p>
          </Card>

          <ResultList
            icon={CheckCircle2}
            color="green"
            title="Strengths"
            items={result.strengths}
          />
          <ResultList
            icon={AlertCircle}
            color="red"
            title="Weaknesses"
            items={result.weaknesses}
          />
          <ResultList
            icon={AlertCircle}
            color="amber"
            title="Missing Sections"
            items={result.missingSections}
          />
          <ResultList
            icon={Lightbulb}
            color="purple"
            title="Action Verb Suggestions"
            items={result.actionVerbs}
          />

          <Card>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold">Content Quality</h3>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {result.contentQuality}
            </p>
          </Card>

          <Card>
            <h3 className="font-bold mb-2">Grammar Analysis</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {result.grammar}
            </p>
          </Card>

          <Card className="md:col-span-2">
            <h3 className="font-bold mb-2">Writing Style</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {result.writingStyle}
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}

function ResultList({ icon: Icon, color, title, items }) {
  if (!items || items.length === 0) return null;

  const colors = {
    green: "text-green-600 bg-green-50 dark:bg-green-950/30",
    red: "text-red-600 bg-red-50 dark:bg-red-950/30",
    amber: "text-amber-600 bg-amber-50 dark:bg-amber-950/30",
    purple: "text-purple-600 bg-purple-50 dark:bg-purple-950/30",
  };

  const iconColor = colors[color].split(" ")[0];

  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        <h3 className="font-bold">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className={`text-sm p-2 rounded ${colors[color]}`}>
            {typeof item === "string" ? item : JSON.stringify(item)}
          </li>
        ))}
      </ul>
    </Card>
  );
}