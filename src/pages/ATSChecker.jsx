import { useState } from "react";
import { ShieldCheck, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { atsCheck } from "../utils/geminiAI";
import { storage } from "../utils/storage";
import { exportTextAsPDF } from "../utils/pdfExport";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import ResumeSelector from "../components/ui/ResumeSelector";

export default function ATSChecker() {
  const { user } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runCheck = async () => {
    if (!resumeText.trim()) return toast.error("Please add resume content");
    setLoading(true);
    setResult(null);

    try {
      const data = await atsCheck(resumeText);
      if (!data) throw new Error("AI returned invalid data");
      setResult(data);
      storage.add(user, "ats", { ...data, resumeText: resumeText.substring(0, 500) });
      toast.success("ATS check complete!");
    } catch (err) {
      toast.error("Check failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!result) return;
    const text = `
ATS COMPATIBILITY REPORT
========================

Overall Score: ${result.overallScore}/100
Formatting: ${result.formattingScore}/100
Keywords: ${result.keywordScore}/100
Readability: ${result.readabilityScore}/100
Section Completeness: ${result.sectionCompletenessScore}/100

DETAILED REPORT:
${result.report}

ISSUES FOUND:
${(result.issues || []).map((i, idx) => `${idx + 1}. ${i}`).join("\n")}

RECOMMENDATIONS:
${(result.recommendations || []).map((r, idx) => `${idx + 1}. ${r}`).join("\n")}
    `;
    exportTextAsPDF(text, "ATS-Report.pdf");
    toast.success("Report downloaded!");
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-amber-600";
    return "text-red-600";
  };

  const getScoreBg = (score) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="ATS Compatibility Checker" subtitle="Check if your resume passes ATS systems" icon={ShieldCheck} />

      <Card className="mb-6">
        <h3 className="font-semibold mb-3">Resume Content</h3>
        <ResumeSelector onChange={(r, text) => setResumeText(text)} />
        <p className="text-center text-sm text-gray-500 my-3">— or paste below —</p>
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={6}
          placeholder="Paste your resume..."
          className="w-full p-4 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 text-sm"
        />
        <div className="mt-4 flex justify-end">
          <Button onClick={runCheck} disabled={loading}>
            <ShieldCheck className="w-4 h-4 inline mr-2" /> Check ATS Score
          </Button>
        </div>
      </Card>

      {loading && <Loader text="Running ATS analysis..." />}

      {result && (
        <div className="space-y-4">
          <Card className="text-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Overall ATS Score</p>
            <div className={`text-7xl font-bold ${getScoreColor(result.overallScore)}`}>
              {result.overallScore}
              <span className="text-3xl text-gray-400">/100</span>
            </div>
            <div className="mt-4 max-w-md mx-auto">
              <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getScoreBg(result.overallScore)} transition-all duration-1000`}
                  style={{ width: `${result.overallScore}%` }}
                />
              </div>
            </div>
            <Button onClick={downloadReport} variant="secondary" className="mt-4">
              <Download className="w-4 h-4 inline mr-2" /> Download PDF Report
            </Button>
          </Card>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ScoreCard label="Formatting" score={result.formattingScore} />
            <ScoreCard label="Keywords" score={result.keywordScore} />
            <ScoreCard label="Readability" score={result.readabilityScore} />
            <ScoreCard label="Sections" score={result.sectionCompletenessScore} />
          </div>

          <Card>
            <h3 className="font-bold text-lg mb-3">Detailed Report</h3>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{result.report}</p>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            {result.issues?.length > 0 && (
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <h3 className="font-bold">Issues Found</h3>
                </div>
                <ul className="space-y-2">
                  {result.issues.map((issue, i) => (
                    <li key={i} className="text-sm p-2 bg-red-50 dark:bg-red-950/30 rounded text-red-700 dark:text-red-300">
                      {issue}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {result.recommendations?.length > 0 && (
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <h3 className="font-bold">Recommendations</h3>
                </div>
                <ul className="space-y-2">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="text-sm p-2 bg-green-50 dark:bg-green-950/30 rounded text-green-700 dark:text-green-300">
                      {rec}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreCard({ label, score }) {
  const color = score >= 80 ? "text-green-600" : score >= 60 ? "text-amber-600" : "text-red-600";
  const bg = score >= 80 ? "bg-green-500" : score >= 60 ? "bg-amber-500" : "bg-red-500";
  return (
    <Card>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{score}<span className="text-base text-gray-400">/100</span></p>
      <div className="mt-2 h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full ${bg}`} style={{ width: `${score}%` }} />
      </div>
    </Card>
  );
}