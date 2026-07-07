import { useState } from "react";
import { TrendingUp, Code, Heart, Award, Wrench, Star, Download } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { skillGapAnalysis } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import { exportTextAsPDF } from "../utils/pdfExport";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function SkillGap() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    if (!resumeText.trim() || !targetRole.trim()) {
      toast.error("Please provide resume and target role");
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const data = await skillGapAnalysis(resumeText, targetRole);
      if (!data) throw new Error("Invalid response");
      setResult({ ...data, targetRole });
      storage.add(user, "skillGaps", { ...data, targetRole });
      toast.success("Skill gap analyzed!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!result) return;
    const text = `
SKILL GAP ANALYSIS REPORT
=========================
Target Role: ${result.targetRole}

MISSING TECHNICAL SKILLS:
${(result.missingTechnical || []).map((s, i) => `${i + 1}. ${s}`).join("\n")}

MISSING SOFT SKILLS:
${(result.missingSoft || []).map((s, i) => `${i + 1}. ${s}`).join("\n")}

MISSING CERTIFICATIONS:
${(result.missingCertifications || []).map((s, i) => `${i + 1}. ${s}`).join("\n")}

MISSING TOOLS:
${(result.missingTools || []).map((s, i) => `${i + 1}. ${s}`).join("\n")}

PRIORITY SKILLS TO LEARN FIRST:
${(result.prioritySkills || []).map((s, i) => `${i + 1}. ${s}`).join("\n")}
    `;
    exportTextAsPDF(text, "SkillGap-Report.pdf");
    toast.success("Report downloaded!");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Skill Gap Analysis"
        subtitle="Find what skills you need for your dream role"
        icon={TrendingUp}
      />

      <Card className="mb-6">
        <h3 className="font-semibold mb-3">Your Resume</h3>
        <ResumeSelector onChange={(r, text) => setResumeText(text)} />
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={5}
          placeholder="Or paste resume..."
          className="w-full mt-3 p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
        />

        <div className="mt-4">
          <label className="block text-sm font-medium mb-1">Target Job Role *</label>
          <input
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Senior Full Stack Developer"
            className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800"
          />
        </div>

        <div className="mt-4 flex justify-end">
          <Button onClick={runAnalysis} disabled={loading}>
            <TrendingUp className="w-4 h-4 inline mr-2" /> Analyze Skill Gap
          </Button>
        </div>
      </Card>

      {loading && <Loader text="Analyzing skill gaps..." />}

      {result && (
        <div className="space-y-4">
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Target Role</p>
              <h3 className="text-xl font-bold">{result.targetRole}</h3>
            </div>
            <Button onClick={downloadReport} variant="secondary">
              <Download className="w-4 h-4 inline mr-2" /> Download Report
            </Button>
          </Card>

          {result.prioritySkills?.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-5 h-5 text-yellow-500" />
                <h3 className="font-bold text-lg">🔥 Priority Skills (Learn First)</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.prioritySkills.map((s, i) => (
                  <span
                    key={i}
                    className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg font-semibold"
                  >
                    {i + 1}. {s}
                  </span>
                ))}
              </div>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <SkillCard
              icon={Code}
              color="blue"
              title="Missing Technical Skills"
              items={result.missingTechnical}
            />
            <SkillCard
              icon={Heart}
              color="pink"
              title="Missing Soft Skills"
              items={result.missingSoft}
            />
            <SkillCard
              icon={Award}
              color="purple"
              title="Missing Certifications"
              items={result.missingCertifications}
            />
            <SkillCard
              icon={Wrench}
              color="green"
              title="Missing Tools"
              items={result.missingTools}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function SkillCard({ icon: Icon, color, title, items }) {
  if (!items || items.length === 0) return null;
  const colors = {
    blue: "text-blue-600 bg-blue-50 dark:bg-blue-950/30",
    pink: "text-pink-600 bg-pink-50 dark:bg-pink-950/30",
    purple: "text-purple-600 bg-purple-50 dark:bg-purple-950/30",
    green: "text-green-600 bg-green-50 dark:bg-green-950/30",
  };
  const iconColor = colors[color].split(" ")[0];

  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        <h3 className="font-bold">{title}</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((s, i) => (
          <span key={i} className={`px-3 py-1.5 rounded-lg text-sm ${colors[color]}`}>
            {s}
          </span>
        ))}
      </div>
    </Card>
  );
}