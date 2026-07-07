import { useState } from "react";
import { Wand2, Copy, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { improveResume } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function ImproveResume() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runImprove = async () => {
    if (!resumeText.trim()) {
      toast.error("Please add resume content");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const data = await improveResume(resumeText);
      if (!data) throw new Error("Invalid response");
      setResult(data);
      storage.add(user, "improvements", { ...data, resumeText: resumeText.substring(0, 300) });
      toast.success("Improvements generated!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied!");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="AI Resume Improvement" subtitle="Get AI-powered improvements for every section" icon={Wand2} />

      <Card className="mb-6">
        <h3 className="font-semibold mb-3">Your Current Resume</h3>
        <ResumeSelector onChange={(r, text) => setResumeText(text)} />
        <p className="text-center text-sm text-gray-500 my-3">— or paste below —</p>
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={8}
          placeholder="Paste your resume content..."
          className="w-full p-4 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
        />
        <div className="mt-4 flex justify-end">
          <Button onClick={runImprove} disabled={loading}>
            <Sparkles className="w-4 h-4 inline mr-2" /> Improve My Resume
          </Button>
        </div>
      </Card>

      {loading && <Loader text="AI is improving your resume..." />}

      {result && (
        <div className="space-y-4">
          <ImprovementCard
            title="Improved Summary"
            content={result.improvedSummary}
            onCopy={() => copyText(result.improvedSummary)}
          />
          <ImprovementCard
            title="Improved Experience Section"
            content={result.improvedExperience}
            onCopy={() => copyText(result.improvedExperience)}
          />
          <ImprovementCard
            title="Improved Projects Section"
            content={result.improvedProjects}
            onCopy={() => copyText(result.improvedProjects)}
          />
          <ImprovementCard
            title="Improved Skills Section"
            content={result.improvedSkills}
            onCopy={() => copyText(result.improvedSkills)}
          />

          {result.rewrittenBullets?.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-purple-600" />
                  Rewritten Bullet Points
                </h3>
                <Button
                  variant="secondary"
                  onClick={() => copyText(result.rewrittenBullets.join("\n"))}
                >
                  <Copy className="w-4 h-4 inline mr-1" /> Copy All
                </Button>
              </div>
              <ul className="space-y-2">
                {result.rewrittenBullets.map((b, i) => (
                  <li
                    key={i}
                    className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg text-sm border-l-4 border-purple-500"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {result.achievementBullets?.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-green-600" />
                  Achievement-Based Bullets
                </h3>
                <Button
                  variant="secondary"
                  onClick={() => copyText(result.achievementBullets.join("\n"))}
                >
                  <Copy className="w-4 h-4 inline mr-1" /> Copy All
                </Button>
              </div>
              <ul className="space-y-2">
                {result.achievementBullets.map((b, i) => (
                  <li
                    key={i}
                    className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg text-sm border-l-4 border-green-500"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function ImprovementCard({ title, content, onCopy }) {
  if (!content) return null;
  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold">{title}</h3>
        <Button variant="secondary" onClick={onCopy}>
          <Copy className="w-4 h-4 inline mr-1" /> Copy
        </Button>
      </div>
      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap bg-gray-50 dark:bg-slate-800 p-4 rounded-lg">
        {content}
      </p>
    </Card>
  );
}